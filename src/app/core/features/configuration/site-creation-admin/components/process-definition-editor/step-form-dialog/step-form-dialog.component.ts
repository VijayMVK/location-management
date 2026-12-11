import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	OnInit,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import {
	FormField,
	InputDirective,
	MultiSelect,
	SingleSelect,
	TextareaModule,
} from '@avolta-ag/ng-library/components/form-field';
import { HintMessage } from '@avolta-ag/ng-library/components/hint';
import { MODAL_DATA, ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { Switch } from '@avolta-ag/ng-library/components/switch';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { catchError, distinctUntilChanged, finalize, map, Observable, of, switchMap } from 'rxjs';
import {
	LOCKED_HINT,
	NOT_YET_APPLIED_LABEL,
	STEP_KEY_MAX_LENGTH,
	SUB_PROCESS_HANDLER_KEY,
} from '../../../constants/site-creation-admin.constants';
import {
	StepDefinitionDetail,
	StepFormDialogData,
	UpsertStepRequest,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { apiErrorMessage, applyServerError, controlErrorMessage } from '../../../utils/server-error.utils';
import { notBlankValidator } from '../../../utils/site-creation-admin-validators';
import {
	parseSubProcessConfig,
	serializeSubProcessConfig,
	toOptions,
	trimToNull,
	uniqueSorted,
} from '../../../utils/site-creation-admin.utils';

type ConfigMode = 'none' | 'subProcess' | 'text';

@Component({
	selector: 'app-step-form-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		ModalContent,
		ModalFooter,
		Fieldset,
		FormField,
		InputDirective,
		SingleSelect,
		MultiSelect,
		TextareaModule,
		ErrorMessage,
		HintMessage,
		Switch,
		Alert,
		Button,
	],
	templateUrl: './step-form-dialog.component.html',
	styleUrl: '../../site-creation-admin-common.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class StepFormDialogComponent implements OnInit {
	private readonly api = inject(SiteCreationAdminApiService);
	private readonly modalRef = inject<ModalRef<StepDefinitionDetail>>(ModalRef);
	private readonly destroyRef = inject(DestroyRef);
	readonly data = inject<StepFormDialogData>(MODAL_DATA);

	readonly isEdit = this.data.step !== null;
	readonly lockedHint = LOCKED_HINT;
	readonly notYetAppliedLabel = NOT_YET_APPLIED_LABEL;
	readonly stepKeyMaxLength = STEP_KEY_MAX_LENGTH;

	/** Create accepts 1..N+1, update 1..N; the backend shifts the other steps. */
	readonly maxSequence = this.isEdit ? this.data.stepCount : this.data.stepCount + 1;

	private readonly initialSubProcess = parseSubProcessConfig(this.data.step?.config ?? null);

	readonly form = inject(FormBuilder).nonNullable.group({
		sequenceNo: [this.data.step?.sequenceNo ?? this.data.stepCount + 1, [Validators.required]],
		stepKey: [
			this.data.step?.stepKey ?? '',
			[Validators.required, notBlankValidator, Validators.maxLength(STEP_KEY_MAX_LENGTH)],
		],
		handlerKey: [this.data.step?.handlerKey ?? '', [Validators.required]],
		required: [this.data.step?.required ?? true],
		config: [this.data.step?.config ?? ''],
		subProcessName: [this.initialSubProcess?.processDefinitionName ?? ''],
		copyUpFieldKeys: [this.initialSubProcess?.copyUpFieldKeys ?? ([] as string[])],
	});

	readonly saving = signal(false);
	readonly saveError = signal<string | null>(null);
	readonly childFieldKeys = signal<string[]>([]);
	readonly childFieldsLoading = signal(false);

	private readonly handlerKey = toSignal(this.form.controls.handlerKey.valueChanges, {
		initialValue: this.form.controls.handlerKey.value,
	});

	readonly selectedHandler = computed(() => this.data.handlers.find(handler => handler.key === this.handlerKey()));

	readonly configMode = computed<ConfigMode>(() => {
		if (this.handlerKey() === SUB_PROCESS_HANDLER_KEY) {
			return 'subProcess';
		}
		const hasHint = !!this.selectedHandler()?.configHint;
		const keepsExistingConfig = !!this.data.step?.config && this.handlerKey() === this.data.step.handlerKey;
		return hasHint || keepsExistingConfig ? 'text' : 'none';
	});

	readonly sequenceOptions: IDropdownOption[] = Array.from({ length: this.maxSequence }, (_, index) => ({
		key: index + 1,
		label: `${index + 1}`,
	}));

	readonly handlerOptions: IDropdownOption[] = this.buildHandlerOptions();

	readonly subProcessOptions: IDropdownOption[] = this.data.otherDefinitions.map(definition => ({
		key: definition.name,
		label: `${definition.name} (v${definition.version})`,
	}));

	readonly copyUpOptions = computed(() =>
		toOptions(uniqueSorted(this.childFieldKeys().concat(this.form.controls.copyUpFieldKeys.value ?? []))),
	);

	ngOnInit(): void {
		if (this.data.isLocked && this.isEdit) {
			this.form.controls.sequenceNo.disable();
			this.form.controls.stepKey.disable();
			this.form.controls.handlerKey.disable();
		}

		this.form.controls.subProcessName.valueChanges
			.pipe(
				distinctUntilChanged(),
				switchMap(name => this.loadChildFieldKeys(name)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe(keys => this.childFieldKeys.set(keys));

		if (this.initialSubProcess) {
			this.loadChildFieldKeys(this.initialSubProcess.processDefinitionName)
				.pipe(takeUntilDestroyed(this.destroyRef))
				.subscribe(keys => this.childFieldKeys.set(keys));
		}
	}

	sequenceError(): string {
		return controlErrorMessage(this.form.controls.sequenceNo, { required: 'Position is required.' });
	}

	stepKeyError(): string {
		return controlErrorMessage(this.form.controls.stepKey, {
			required: 'Step key is required.',
			maxlength: `Step key must be at most ${STEP_KEY_MAX_LENGTH} characters.`,
		});
	}

	handlerError(): string {
		return controlErrorMessage(this.form.controls.handlerKey, { required: 'Handler is required.' });
	}

	configError(): string {
		return controlErrorMessage(this.form.controls.config, {});
	}

	subProcessError(): string {
		return controlErrorMessage(this.form.controls.subProcessName, {
			required: 'Choose the process to run as a sub-process.',
		});
	}

	submit(): void {
		this.saveError.set(null);
		this.syncSubProcessValidator();
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		this.saving.set(true);
		this.save(this.buildRequest())
			.pipe(
				finalize(() => this.saving.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: step => this.modalRef.close(step),
				error: error => {
					const configControl = this.configMode() === 'subProcess' ? 'subProcessName' : 'config';
					if (!applyServerError(this.form, error, { config: configControl })) {
						this.saveError.set(apiErrorMessage(error));
					}
				},
			});
	}

	cancel(): void {
		this.modalRef.close(null);
	}

	private save(request: UpsertStepRequest): Observable<StepDefinitionDetail> {
		return this.data.step
			? this.api.updateStep(this.data.step.id, request)
			: this.api.createStep(this.data.definitionId, request);
	}

	private buildRequest(): UpsertStepRequest {
		const value = this.form.getRawValue();
		let config: string | null = null;
		if (this.configMode() === 'subProcess') {
			config = serializeSubProcessConfig(value.subProcessName, value.copyUpFieldKeys ?? []);
		} else if (this.configMode() === 'text') {
			config = trimToNull(value.config);
		}
		return {
			sequenceNo: Number(value.sequenceNo),
			stepKey: value.stepKey.trim(),
			handlerKey: value.handlerKey,
			required: value.required,
			config,
		};
	}

	private syncSubProcessValidator(): void {
		const control = this.form.controls.subProcessName;
		control.setValidators(this.configMode() === 'subProcess' ? [Validators.required] : []);
		control.updateValueAndValidity({ emitEvent: false });
	}

	private loadChildFieldKeys(name: string): Observable<string[]> {
		const child = this.data.otherDefinitions.find(definition => definition.name === name);
		if (!child) {
			return of([]);
		}
		this.childFieldsLoading.set(true);
		return this.api.getProcessDefinition(child.id).pipe(
			map(detail =>
				uniqueSorted(
					detail.steps.reduce<string[]>(
						(keys, step) => keys.concat(step.fields.map(field => field.fieldKey)),
						[],
					),
				),
			),
			catchError(() => of<string[]>([])),
			finalize(() => this.childFieldsLoading.set(false)),
		);
	}

	private buildHandlerOptions(): IDropdownOption[] {
		const options: IDropdownOption[] = this.data.handlers.map(handler => ({
			key: handler.key,
			label: handler.async ? `${handler.key} (async)` : handler.key,
		}));
		const current = this.data.step?.handlerKey;
		if (current && !options.some(option => option.key === current)) {
			options.push({ key: current, label: current });
		}
		return options.sort((a, b) => a.label.localeCompare(b.label));
	}
}
