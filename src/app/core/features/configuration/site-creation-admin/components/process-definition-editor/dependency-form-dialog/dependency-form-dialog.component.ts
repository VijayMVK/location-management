import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { FormField, InputDirective, SingleSelect, TextareaModule } from '@avolta-ag/ng-library/components/form-field';
import { HintMessage } from '@avolta-ag/ng-library/components/hint';
import { MODAL_DATA, ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { finalize, Observable } from 'rxjs';
import {
	EXPRESSION_HINT,
	EXPRESSION_MAX_LENGTH,
	MESSAGE_REQUIRED_RULE_TYPES,
	MESSAGE_RULE_TYPES,
	RULE_MESSAGE_MAX_LENGTH,
	RULE_TYPE_OPTIONS,
	RULE_TYPES,
	SINGLE_RULE_TYPES,
} from '../../../constants/site-creation-admin.constants';
import {
	DependencyFormDialogData,
	FieldDependencyAdmin,
	FieldDependencyRuleType,
	UpsertDependencyRequest,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import {
	apiErrorMessage,
	applyServerError,
	controlErrorMessage,
	SERVER_ERROR_KEY,
} from '../../../utils/server-error.utils';
import { notBlankValidator } from '../../../utils/site-creation-admin-validators';
import { trimToNull } from '../../../utils/site-creation-admin.utils';

@Component({
	selector: 'app-dependency-form-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		ModalContent,
		ModalFooter,
		Fieldset,
		FormField,
		InputDirective,
		SingleSelect,
		TextareaModule,
		ErrorMessage,
		HintMessage,
		Alert,
		Button,
	],
	templateUrl: './dependency-form-dialog.component.html',
	styleUrl: '../../site-creation-admin-common.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class DependencyFormDialogComponent {
	private readonly api = inject(SiteCreationAdminApiService);
	private readonly modalRef = inject<ModalRef<FieldDependencyAdmin>>(ModalRef);
	private readonly destroyRef = inject(DestroyRef);
	readonly data = inject<DependencyFormDialogData>(MODAL_DATA);

	private readonly dependency = this.data.dependency;
	readonly isEdit = this.dependency !== null;
	readonly expressionHint = EXPRESSION_HINT;
	readonly expressionMaxLength = EXPRESSION_MAX_LENGTH;
	readonly messageMaxLength = RULE_MESSAGE_MAX_LENGTH;

	readonly form = inject(FormBuilder).group({
		targetFieldKey: [this.dependency?.targetFieldKey ?? (null as string | null), [Validators.required]],
		ruleType: [this.dependency?.ruleType ?? (null as FieldDependencyRuleType | null), [Validators.required]],
		expression: [
			this.dependency?.expression ?? '',
			[Validators.required, notBlankValidator, Validators.maxLength(EXPRESSION_MAX_LENGTH)],
		],
		message: [this.dependency?.message ?? '', [Validators.maxLength(RULE_MESSAGE_MAX_LENGTH)]],
	});

	readonly saving = signal(false);
	readonly saveError = signal<string | null>(null);

	private readonly targetFieldKey = toSignal(this.form.controls.targetFieldKey.valueChanges, {
		initialValue: this.form.controls.targetFieldKey.value,
	});
	private readonly ruleType = toSignal(this.form.controls.ruleType.valueChanges, {
		initialValue: this.form.controls.ruleType.value,
	});

	readonly targetOptions: IDropdownOption[] = [...this.data.step.fields]
		.sort((a, b) => a.displayOrder - b.displayOrder)
		.map(field => ({ key: field.fieldKey, label: `${field.label} (${field.fieldKey})` }));

	/** Single-rule types already used on the chosen target (by another rule) are not offered. */
	readonly ruleTypeOptions = computed<IDropdownOption[]>(() => {
		const target = this.targetFieldKey();
		const usedTypes = new Set(
			this.data.step.dependencies
				.filter(rule => rule.targetFieldKey === target && rule.id !== this.dependency?.id)
				.map(rule => rule.ruleType),
		);
		return RULE_TYPES.map(type => ({
			key: type,
			label: RULE_TYPE_OPTIONS[type].label,
			disabled: SINGLE_RULE_TYPES.includes(type) && usedTypes.has(type),
		}));
	});

	readonly ruleDescription = computed(() => {
		const type = this.ruleType();
		return type ? RULE_TYPE_OPTIONS[type].description : '';
	});
	readonly showsMessage = computed(() => {
		const type = this.ruleType();
		return !!type && MESSAGE_RULE_TYPES.includes(type);
	});
	readonly messageRequired = computed(() => {
		const type = this.ruleType();
		return !!type && MESSAGE_REQUIRED_RULE_TYPES.includes(type);
	});

	targetError(): string {
		return controlErrorMessage(this.form.controls.targetFieldKey, { required: 'Target field is required.' });
	}

	ruleTypeError(): string {
		return controlErrorMessage(this.form.controls.ruleType, { required: 'Rule type is required.' });
	}

	expressionError(): string {
		return controlErrorMessage(this.form.controls.expression, {
			required: 'Expression is required.',
			maxlength: `Expression must be at most ${EXPRESSION_MAX_LENGTH} characters.`,
		});
	}

	messageError(): string {
		return controlErrorMessage(this.form.controls.message, {
			required: 'A Warning If rule needs a message.',
			maxlength: `Message must be at most ${RULE_MESSAGE_MAX_LENGTH} characters.`,
		});
	}

	submit(): void {
		this.saveError.set(null);
		this.syncMessageValidators();
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		if (this.isRuleTypeTaken()) {
			this.form.controls.ruleType.setErrors({
				[SERVER_ERROR_KEY]: 'This field already has a rule of this type.',
			});
			this.form.controls.ruleType.markAsTouched();
			return;
		}
		this.saving.set(true);
		this.save(this.buildRequest())
			.pipe(
				finalize(() => this.saving.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: rule => this.modalRef.close(rule),
				error: error => {
					if (!applyServerError(this.form, error)) {
						this.saveError.set(apiErrorMessage(error));
					}
				},
			});
	}

	cancel(): void {
		this.modalRef.close(null);
	}

	private save(request: UpsertDependencyRequest): Observable<FieldDependencyAdmin> {
		return this.dependency
			? this.api.updateDependency(this.dependency.id, request)
			: this.api.createDependency(this.data.step.id, request);
	}

	/** Message is only meaningful for Value Constraint and Warning If; other types send null. */
	private buildRequest(): UpsertDependencyRequest {
		const value = this.form.getRawValue();
		return {
			targetFieldKey: value.targetFieldKey ?? '',
			ruleType: value.ruleType as FieldDependencyRuleType,
			expression: (value.expression ?? '').trim(),
			message: this.showsMessage() ? trimToNull(value.message) : null,
		};
	}

	private isRuleTypeTaken(): boolean {
		const type = this.form.controls.ruleType.value;
		return !!this.ruleTypeOptions().find(option => option.key === type)?.disabled;
	}

	private syncMessageValidators(): void {
		const control = this.form.controls.message;
		control.setValidators(
			this.messageRequired()
				? [Validators.required, notBlankValidator, Validators.maxLength(RULE_MESSAGE_MAX_LENGTH)]
				: [Validators.maxLength(RULE_MESSAGE_MAX_LENGTH)],
		);
		control.updateValueAndValidity({ emitEvent: false });
	}
}
