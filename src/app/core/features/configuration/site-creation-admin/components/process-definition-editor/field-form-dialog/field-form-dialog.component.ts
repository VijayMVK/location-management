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
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import {
	FormField,
	InputDirective,
	InputNumberDirective,
	MultiSelect,
	SingleSelect,
} from '@avolta-ag/ng-library/components/form-field';
import { HintMessage } from '@avolta-ag/ng-library/components/hint';
import { MODAL_DATA, ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { Switch } from '@avolta-ag/ng-library/components/switch';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { finalize, Observable } from 'rxjs';
import {
	FIELD_DATA_TYPES,
	FIELD_KEY_MAX_LENGTH,
	FIELD_LABEL_MAX_LENGTH,
	FIELD_PATTERN_MAX_LENGTH,
	FORMAT_SCALE_MAX,
	LOCKED_HINT,
	MAX_LOOKUP_FILTER_KEYS,
	NUMERIC_FORMAT_DATA_TYPES,
	RESERVED_RULE_KEYS,
	TARGET_IDENTIFIER_MAX_LENGTH,
	TARGET_IDENTIFIER_PATTERN,
	TEXT_FORMAT_DATA_TYPES,
} from '../../../constants/site-creation-admin.constants';
import {
	FieldDataType,
	FieldDefinitionAdmin,
	FieldFormDialogData,
	UpsertFieldRequest,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { apiErrorMessage, applyServerError, controlErrorMessage } from '../../../utils/server-error.utils';
import {
	maxItemsValidator,
	notBlankValidator,
	notGreaterThanSiblingValidator,
	requiredWithSiblingValidator,
	reservedPrefixValidator,
} from '../../../utils/site-creation-admin-validators';
import {
	isProtectedFieldKey,
	rulesUsingKey,
	toNumberOrNull,
	toOptions,
	trimToNull,
	uniqueSorted,
} from '../../../utils/site-creation-admin.utils';

@Component({
	selector: 'app-field-form-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		ModalContent,
		ModalFooter,
		Fieldset,
		FormField,
		InputDirective,
		InputNumberDirective,
		SingleSelect,
		MultiSelect,
		ErrorMessage,
		HintMessage,
		Switch,
		Alert,
		Button,
	],
	templateUrl: './field-form-dialog.component.html',
	styleUrl: '../../site-creation-admin-common.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class FieldFormDialogComponent implements OnInit {
	private readonly api = inject(SiteCreationAdminApiService);
	private readonly modalRef = inject<ModalRef<FieldDefinitionAdmin>>(ModalRef);
	private readonly destroyRef = inject(DestroyRef);
	readonly data = inject<FieldFormDialogData>(MODAL_DATA);

	private readonly field = this.data.field;
	readonly isEdit = this.field !== null;
	readonly lockedHint = LOCKED_HINT;
	readonly fieldKeyMaxLength = FIELD_KEY_MAX_LENGTH;
	readonly labelMaxLength = FIELD_LABEL_MAX_LENGTH;
	readonly patternMaxLength = FIELD_PATTERN_MAX_LENGTH;
	readonly targetMaxLength = TARGET_IDENTIFIER_MAX_LENGTH;
	readonly formatScaleMax = FORMAT_SCALE_MAX;
	readonly maxLookupFilterKeys = MAX_LOOKUP_FILTER_KEYS;
	readonly derivedFrom = this.field?.derivedFrom ?? null;
	readonly isProtectedKey = !!this.field && isProtectedFieldKey(this.field.fieldKey);

	readonly form = inject(FormBuilder).group({
		fieldKey: [
			this.field?.fieldKey ?? '',
			[
				Validators.required,
				notBlankValidator,
				Validators.maxLength(FIELD_KEY_MAX_LENGTH),
				reservedPrefixValidator,
			],
		],
		label: [
			this.field?.label ?? '',
			[Validators.required, notBlankValidator, Validators.maxLength(FIELD_LABEL_MAX_LENGTH)],
		],
		dataType: [this.field?.dataType ?? ('STRING' as FieldDataType), [Validators.required]],
		required: [this.field?.required ?? false],
		displayOrder: [this.field?.displayOrder ?? this.nextDisplayOrder(), [Validators.required]],
		maxLength: [this.field?.maxLength ?? (null as number | null), [Validators.min(1)]],
		pattern: [this.field?.pattern ?? '', [Validators.maxLength(FIELD_PATTERN_MAX_LENGTH)]],
		minValue: [this.field?.minValue ?? (null as number | null), [notGreaterThanSiblingValidator('maxValue')]],
		maxValue: [this.field?.maxValue ?? (null as number | null)],
		maxScale: [
			this.field?.maxScale ?? (null as number | null),
			[Validators.min(0), Validators.max(FORMAT_SCALE_MAX)],
		],
		maxPrecision: [
			this.field?.maxPrecision ?? (null as number | null),
			[Validators.min(0), Validators.max(FORMAT_SCALE_MAX)],
		],
		lookupSource: [this.field?.lookupSource ?? (null as string | null)],
		lookupFilterFieldKeys: [
			this.field?.lookupFilterFieldKeys ?? ([] as string[]),
			[maxItemsValidator(MAX_LOOKUP_FILTER_KEYS)],
		],
		targetTable: [
			this.field?.targetTable ?? '',
			[
				Validators.maxLength(TARGET_IDENTIFIER_MAX_LENGTH),
				Validators.pattern(TARGET_IDENTIFIER_PATTERN),
				requiredWithSiblingValidator('targetColumn'),
			],
		],
		targetColumn: [
			this.field?.targetColumn ?? '',
			[
				Validators.maxLength(TARGET_IDENTIFIER_MAX_LENGTH),
				Validators.pattern(TARGET_IDENTIFIER_PATTERN),
				requiredWithSiblingValidator('targetTable'),
			],
		],
	});

	readonly saving = signal(false);
	readonly saveError = signal<string | null>(null);

	private readonly dataType = toSignal(this.form.controls.dataType.valueChanges, {
		initialValue: this.form.controls.dataType.value,
	});
	private readonly lookupSource = toSignal(this.form.controls.lookupSource.valueChanges, {
		initialValue: this.form.controls.lookupSource.value,
	});
	private readonly fieldKey = toSignal(this.form.controls.fieldKey.valueChanges, {
		initialValue: this.form.controls.fieldKey.value,
	});
	private readonly targetTable = toSignal(this.form.controls.targetTable.valueChanges, {
		initialValue: this.form.controls.targetTable.value,
	});
	private readonly targetColumn = toSignal(this.form.controls.targetColumn.valueChanges, {
		initialValue: this.form.controls.targetColumn.value,
	});

	readonly showsTextFormat = computed(() => TEXT_FORMAT_DATA_TYPES.includes(this.dataType() as FieldDataType));
	readonly showsNumericFormat = computed(() =>
		NUMERIC_FORMAT_DATA_TYPES.includes(this.dataType() as FieldDataType),
	);
	readonly isUnmapped = computed(() => !trimToNull(this.targetTable()) && !trimToNull(this.targetColumn()));

	readonly sourceFilterKeys = computed(
		() => this.data.lookupSources.find(source => source.key === this.lookupSource())?.filterKeys ?? [],
	);

	/** Expressions still reading the old key after a rename; the backend does not rewrite them. */
	readonly renameAffectedRules = computed(() => {
		const oldKey = this.field?.fieldKey;
		const newKey = this.fieldKey()?.trim();
		if (!oldKey || !newKey || newKey === oldKey) {
			return [];
		}
		return rulesUsingKey(this.data.processRules, oldKey);
	});

	readonly dataTypeOptions: IDropdownOption[] = toOptions(FIELD_DATA_TYPES);

	readonly lookupSourceOptions: IDropdownOption[] = toOptions(
		uniqueSorted(
			this.data.lookupSources
				.map(source => source.key)
				.concat(this.field?.lookupSource ? [this.field.lookupSource] : []),
		),
	);

	/** Field keys of the whole process plus the reserved keys; a field cannot filter by itself. */
	readonly filterKeyOptions: IDropdownOption[] = toOptions(
		uniqueSorted(
			this.data.processFieldKeys
				.filter(key => key !== this.field?.fieldKey)
				.concat(RESERVED_RULE_KEYS, this.field?.lookupFilterFieldKeys ?? []),
		),
	);

	ngOnInit(): void {
		if (this.data.isLocked && this.isEdit) {
			this.form.controls.fieldKey.disable();
		}
		this.syncLookupFilterState(this.form.controls.lookupSource.value);

		this.form.controls.lookupSource.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(source => this.syncLookupFilterState(source));

		this.revalidateOnChange(this.form.controls.targetTable, this.form.controls.targetColumn);
		this.revalidateOnChange(this.form.controls.targetColumn, this.form.controls.targetTable);
		this.revalidateOnChange(this.form.controls.maxValue, this.form.controls.minValue);
	}

	fieldKeyError(): string {
		return controlErrorMessage(this.form.controls.fieldKey, {
			required: 'Field key is required.',
			maxlength: `Field key must be at most ${FIELD_KEY_MAX_LENGTH} characters.`,
			reservedPrefix: 'Field keys starting with "_" are reserved.',
		});
	}

	labelError(): string {
		return controlErrorMessage(this.form.controls.label, {
			required: 'Label is required.',
			maxlength: `Label must be at most ${FIELD_LABEL_MAX_LENGTH} characters.`,
		});
	}

	dataTypeError(): string {
		return controlErrorMessage(this.form.controls.dataType, { required: 'Data type is required.' });
	}

	displayOrderError(): string {
		return controlErrorMessage(this.form.controls.displayOrder, { required: 'Display order is required.' });
	}

	maxLengthError(): string {
		return controlErrorMessage(this.form.controls.maxLength, { min: 'Max length must be 1 or higher.' });
	}

	patternError(): string {
		return controlErrorMessage(this.form.controls.pattern, {
			maxlength: `Pattern must be at most ${FIELD_PATTERN_MAX_LENGTH} characters.`,
		});
	}

	minValueError(): string {
		return controlErrorMessage(this.form.controls.minValue, {
			greaterThanSibling: 'Min value cannot be greater than max value.',
		});
	}

	scaleError(controlName: 'maxScale' | 'maxPrecision'): string {
		return controlErrorMessage(this.form.controls[controlName], {
			min: `Must be between 0 and ${FORMAT_SCALE_MAX}.`,
			max: `Must be between 0 and ${FORMAT_SCALE_MAX}.`,
		});
	}

	lookupSourceError(): string {
		return controlErrorMessage(this.form.controls.lookupSource, {});
	}

	lookupFilterError(): string {
		return controlErrorMessage(this.form.controls.lookupFilterFieldKeys, {
			maxItems: `Select at most ${MAX_LOOKUP_FILTER_KEYS} filter keys.`,
		});
	}

	targetError(controlName: 'targetTable' | 'targetColumn'): string {
		return controlErrorMessage(this.form.controls[controlName], {
			requiredWithSibling: 'Set both the table and the column, or neither.',
			pattern: 'Use letters, digits and "_" only, not starting with a digit.',
			maxlength: `Must be at most ${TARGET_IDENTIFIER_MAX_LENGTH} characters.`,
		});
	}

	submit(): void {
		this.saveError.set(null);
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
				next: field => this.modalRef.close(field),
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

	private save(request: UpsertFieldRequest): Observable<FieldDefinitionAdmin> {
		return this.field
			? this.api.updateField(this.field.id, request)
			: this.api.createField(this.data.step.id, request);
	}

	/** The whole object is sent: the backend clears lookup and target properties that are omitted. */
	private buildRequest(): UpsertFieldRequest {
		const value = this.form.getRawValue();
		const lookupSource = trimToNull(value.lookupSource);
		return {
			fieldKey: (value.fieldKey ?? '').trim(),
			label: (value.label ?? '').trim(),
			dataType: value.dataType as FieldDataType,
			required: !!value.required,
			displayOrder: Number(value.displayOrder),
			maxLength: toNumberOrNull(value.maxLength),
			pattern: trimToNull(value.pattern),
			minValue: toNumberOrNull(value.minValue),
			maxValue: toNumberOrNull(value.maxValue),
			maxScale: toNumberOrNull(value.maxScale),
			maxPrecision: toNumberOrNull(value.maxPrecision),
			lookupSource,
			lookupFilterFieldKeys: lookupSource ? (value.lookupFilterFieldKeys ?? []) : [],
			targetTable: trimToNull(value.targetTable),
			targetColumn: trimToNull(value.targetColumn),
		};
	}

	private nextDisplayOrder(): number {
		return this.data.step.fields.reduce((max, field) => Math.max(max, field.displayOrder), 0) + 1;
	}

	private syncLookupFilterState(source: string | null): void {
		const control = this.form.controls.lookupFilterFieldKeys;
		if (trimToNull(source)) {
			control.enable({ emitEvent: false });
		} else {
			control.setValue([], { emitEvent: false });
			control.disable({ emitEvent: false });
		}
	}

	private revalidateOnChange(source: AbstractControl, dependent: AbstractControl): void {
		source.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(() => dependent.updateValueAndValidity({ emitEvent: false }));
	}
}
