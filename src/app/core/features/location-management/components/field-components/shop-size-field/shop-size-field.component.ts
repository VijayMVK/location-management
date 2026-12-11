import { NgClass } from '@angular/common';
import {
	Component,
	DestroyRef,
	EventEmitter,
	inject,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, UntypedFormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
	OnFieldPastePayload,
	OnOpenHistoryPopUpPayload,
	OnRemoveZeroPayload,
	OnSubFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import {
	MAX_SQFT_VALUE,
	MAX_SQM_VALUE,
	SQFT_VALUE,
	SQM_VALUE,
} from 'app/shared/constants/units-of-measure.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IShopSize } from 'app/shared/models/shop-size.model';
import {
	formatShopSizeDisplay,
	pickShopSizeDisplayValue,
	ShopSizeEditedIn,
} from 'app/shared/utils/shop-size-unit.utils';
import { HasLocationCellErrorPipe } from '../../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../../shared/pipes/location-field-tooltip.pipe';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { FieldErrorMessageComponent } from '../field-error-message/field-error-message.component';
import { LabelFieldComponent } from '../label-field/label-field.component';
import { DialogLabelInputFieldComponent } from '../label-input-field/dialog-label-input-field/dialog-label-input-field.component';
import { LabelInputFieldComponent } from '../label-input-field/label-input-field.component';

type ShopSizePairField = 'totalCommercialSpace' | 'totalContractualSpace' | 'totalSqm';

@Component({
	selector: 'app-shop-size-field',
	standalone: true,
	imports: [
		NgClass,
		MatTooltipModule,
		LabelFieldComponent,
		LabelInputFieldComponent,
		DialogLabelInputFieldComponent,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
	],
	templateUrl: './shop-size-field.component.html',
	styleUrl: './shop-size-field.component.scss',
})
export class ShopSizeFieldComponent implements OnChanges {
	@Input() field: LocationAddEditFormField;
	@Input() unitOfMeasure: string;
	@Input() disableTotalOperationalSpace = false;
	@Input() addEditForm: UntypedFormGroup;

	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	@Output() openHistoryPopUp = new EventEmitter<OnOpenHistoryPopUpPayload>();

	@Output() removeZero = new EventEmitter<OnRemoveZeroPayload>();
	@Output() fieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldPaste = new EventEmitter<OnFieldPastePayload>();

	@Output() openLocationSizeDataDialog = new EventEmitter<void>();

	@Output() openTotalOperationDialog = new EventEmitter<LocationAddEditFormField>();

	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly store = inject(LocationManagementAddEditStoreService);

	private readonly destroyRef = inject(DestroyRef);
	private readonly formControlsDestroyed$ = new Subject<void>();
	/** Tracked so unit switches can replace max without wiping required/mandatory validators. */
	private currentMaxValidator: ValidatorFn | null = null;

	ngOnChanges(changes: SimpleChanges): void {
		if (!changes) return;

		if ((changes['field'] || changes['addEditForm']) && this.field && this.addEditForm) {
			this.bindShopSizeControlSubscriptions();
		}

		// Form rebuild (new field/addEditForm) or unit change → project the stored SQM/SQF pair.
		if (
			(changes['unitOfMeasure'] || changes['field'] || changes['addEditForm']) &&
			this.unitOfMeasure &&
			this.field &&
			this.addEditForm
		) {
			this.onUnitOfMeasureChange(this.unitOfMeasure);
		}
	}

	private bindShopSizeControlSubscriptions(): void {
		this.formControlsDestroyed$.next();

		const totalContractualSpaceFc = this.addEditForm.get('shopSize.totalContractualSpace');
		totalContractualSpaceFc?.valueChanges
			.pipe(takeUntil(this.formControlsDestroyed$), takeUntilDestroyed(this.destroyRef))
			.subscribe(value => this.onTotalContractualSpaceChange(value));

		const totalCommercialSpaceFc = this.addEditForm.get('shopSize.totalCommercialSpace');
		totalCommercialSpaceFc?.valueChanges
			.pipe(takeUntil(this.formControlsDestroyed$), takeUntilDestroyed(this.destroyRef))
			.subscribe(value => this.onTotalCommercialSpaceChange(value));
	}

	onTotalContractualSpaceBlur(): void {
		const totalContractualSpaceFc = this.addEditForm.get('shopSize.totalContractualSpace');
		if (!totalContractualSpaceFc.value) {
			totalContractualSpaceFc.setValue(formatShopSizeDisplay(0));
		}
	}

	onTotalContractualSpaceChange(value: number): void {
		if (value === null || value === undefined) return;

		const subfield = this.field.subFields.find(subfield => subfield.field === 'totalContractualSpace');
		const positiveValue = this.locationFormService.handleNegativeValue(value, subfield);
		const formatedValue = formatShopSizeDisplay(positiveValue);

		this.commitEditedDisplayValue('totalContractualSpace', formatedValue);

		this.fieldChange.emit({
			subfield,
			event: formatedValue,
		});
	}

	onTotalCommercialSpaceChange(value: number): void {
		if (value === null || value === undefined) return;

		const subfield = this.field.subFields.find(subfield => subfield.field === 'totalCommercialSpace');
		const formatedValue = formatShopSizeDisplay(value);

		this.commitEditedDisplayValue('totalCommercialSpace', formatedValue);

		this.fieldChange.emit({
			subfield,
			event: formatedValue,
		});
	}

	/** Re-projects form controls from the stored SQM/SQF pair. No conversion. */
	public onUnitOfMeasureChange(unitOfMeasure: string): void {
		if (!unitOfMeasure || !this.field) return;

		this.unitOfMeasure = unitOfMeasure;
		this.projectAllDisplayValues();
		this.setMaxValidatorsForShopSizeFields();
	}

	/** Applies an operational-space dialog edit in the active unit only. */
	public applyOperationalSpaceEdit(displayValue: number): void {
		this.commitEditedDisplayValue('totalCommercialSpace', formatShopSizeDisplay(displayValue));
	}

	private projectAllDisplayValues(): void {
		for (const fieldName of ['totalCommercialSpace', 'totalContractualSpace', 'totalSqm'] as const) {
			const subfield = this.field.subFields.find(f => f.field === fieldName);
			if (!subfield) continue;
			this.projectDisplayValue(fieldName, subfield);
		}
	}

	private projectDisplayValue(fieldName: ShopSizePairField, field: LocationAddEditFormField): void {
		const shopSize = this.store.requestData()?.shopSize;
		const displayValue = this.getDisplayValueForField(fieldName, shopSize);
		const formatted = formatShopSizeDisplay(displayValue, field.numberOfDigits ?? 2);

		if (!this.store.isFixedAttributeField(field)) {
			const shopSizeFormGroup = this.addEditForm.controls['shopSize'] as FormGroup;
			const control = shopSizeFormGroup.get(field.field);
			control?.setValue(formatted, { emitEvent: false });
		}
	}

	private getDisplayValueForField(fieldName: ShopSizePairField, shopSize: IShopSize): number | null {
		if (!shopSize) return null;

		if (fieldName === 'totalCommercialSpace') {
			return pickShopSizeDisplayValue(
				shopSize.totalCommercialSpace,
				shopSize.totalCommercialSpaceSqf,
				this.unitOfMeasure || SQM_VALUE,
			);
		}
		if (fieldName === 'totalContractualSpace') {
			return pickShopSizeDisplayValue(
				shopSize.totalContractualSpace,
				shopSize.totalContractualSpaceSqf,
				this.unitOfMeasure || SQM_VALUE,
			);
		}
		return pickShopSizeDisplayValue(shopSize.totalSqm, shopSize.totalSqmSqf, this.unitOfMeasure || SQM_VALUE);
	}

	private commitEditedDisplayValue(fieldName: 'totalCommercialSpace' | 'totalContractualSpace', value: string): void {
		const numericValue = Number(value);
		const unit = (this.unitOfMeasure || SQM_VALUE) as ShopSizeEditedIn;
		const requestData = this.store.requestData();
		const shopSize: IShopSize = { ...requestData?.shopSize };
		const updateData: Partial<ILocationDetails> = {};

		if (fieldName === 'totalContractualSpace') {
			if (unit === SQFT_VALUE) {
				shopSize.totalContractualSpaceSqf = numericValue;
			} else {
				shopSize.totalContractualSpace = numericValue;
			}
			shopSize.totalContractualSpaceEditedIn = unit;
		} else {
			if (unit === SQFT_VALUE) {
				shopSize.totalCommercialSpaceSqf = numericValue;
			} else {
				shopSize.totalCommercialSpace = numericValue;
			}
			shopSize.totalCommercialSpaceEditedIn = unit;
			// Keep the other unit in store for display; save path nulls it via editedIn.
			updateData.locationOperationalSize = {
				...requestData?.locationOperationalSize,
				...(unit === SQFT_VALUE
					? { totalOperationalSpaceSqf: numericValue }
					: { totalOperationalSpace: numericValue }),
			};
		}

		updateData.shopSize = shopSize;
		this.store.updateRequestData(updateData);

		const field = this.field.subFields.find(subfield => subfield.field === fieldName);
		if (field && !this.store.isFixedAttributeField(field)) {
			const shopSizeFormGroup = this.addEditForm.controls['shopSize'] as FormGroup;
			shopSizeFormGroup.get(fieldName)?.setValue(value, { emitEvent: false });
		}
	}

	private setMaxValidatorsForShopSizeFields(): void {
		const shopSizeFormGroup = this.addEditForm.controls['shopSize'] as FormGroup;
		const maximumValue = this.unitOfMeasure === SQM_VALUE ? MAX_SQM_VALUE : MAX_SQFT_VALUE;
		const nextMaxValidator = Validators.max(maximumValue);

		for (const fieldName of ['totalCommercialSpace', 'totalContractualSpace'] as const) {
			const control = shopSizeFormGroup.get(fieldName);
			if (!control) continue;

			if (this.currentMaxValidator) {
				control.removeValidators(this.currentMaxValidator);
			}
			control.addValidators(nextMaxValidator);
			control.updateValueAndValidity({ emitEvent: false });
		}

		this.currentMaxValidator = nextMaxValidator;
	}
}
