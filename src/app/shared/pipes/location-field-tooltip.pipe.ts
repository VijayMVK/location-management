import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationManagementAddEditStoreService } from 'app/core/features/location-management/components/location-management-add-edit/location-management-add-edit.store.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRegion } from 'app/shared/models/region.model';

@Pipe({
	name: 'locationFieldTooltip',
	pure: true,
	standalone: true,
})
export class LocationFieldTooltipPipe implements PipeTransform {
	private readonly locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);
	private readonly store = inject(LocationManagementAddEditStoreService);

	transform(
		field: LocationAddEditFormField,
		requestData: ILocationDetails,
		addEditForm: UntypedFormGroup,
		isShopSizeDisabled?: boolean,
	): string | null {
		const isFixedAttributeField = this.store.isFixedAttributeField(field);
		if (isShopSizeDisabled === undefined || isShopSizeDisabled === null) {
			isShopSizeDisabled = this.store.isShopSizeDisabled();
		}
        
		if (isFixedAttributeField) {
			return 'The value change for this field is disabled. You can contact a Supervisor for any changes needed.';
		}

		if (this.store.profile()?.disabledFields?.includes(field?.field)) {
			return `${field.label} is not editable for your current role and request.`;
		}

		const missingParent = this.parentFieldIsEmpty(field, this.store.fields, addEditForm);
		if (field.parentField && missingParent) {
			const parentField = this.store.fields.find(f => f.field === missingParent);
			return `First you will need to choose a ${parentField?.label}.`;
		}

		if (!this.locationManagementApplicabilityService.isFieldApplicable(field, requestData, addEditForm)) {
			return 'This field is not applicable.';
		}

		if (
			field.field === 'globalName' &&
			!this.locationManagementApplicabilityService.isGlobalNameEditable(requestData)
		) {
			return 'Global Name can only be edited by Location Supervisor after first submission.';
		}

		if (
			isShopSizeDisabled &&
			(field.field === 'totalContractualSpace' || field.field === 'totalCommercialSpace')
		) {
			return 'The value change for this field is disabled. You can contact a Supervisor for any changes needed.';
		}

		if (field.field === 'businessTypeLvl2') {
			const { isNorthAmerica, businessTypeValue, taxationTypeValue } =
				this.getNorthAmericaBusinessContext(addEditForm);
			const taxationTypeField = this.store.fields.find(f => f.field === 'taxationType');

			if (isNorthAmerica && businessTypeValue === BUSINESS_TYPE.RETAIL && !taxationTypeValue) {
				return `First you will need to choose a ${taxationTypeField?.label || 'Taxation Type'}.`;
			}
		}

		return null;
	}

	private parentFieldIsEmpty(
		field: LocationAddEditFormField,
		fields: LocationAddEditFormField[],
		addEditForm: UntypedFormGroup,
	): string | null {
		const parentFields = Array.isArray(field?.parentField) ? field.parentField : [field?.parentField];
		for (const parentFieldName of parentFields) {
			const parentField = fields.find(f => f.field === parentFieldName);
			const parentFieldCtrl = addEditForm.controls[parentFieldName];
			if (!parentField) {
				continue;
			}
			const isEmpty =
				parentField.inputType === 'radio'
					? ![false, true].includes(parentFieldCtrl?.value)
					: !parentFieldCtrl?.value;

			if (isEmpty) {
				return parentFieldName;
			}
		}
		return null;
	}

	private getNorthAmericaBusinessContext(addEditForm: UntypedFormGroup): {
		isNorthAmerica: boolean;
		businessTypeValue: string;
		taxationTypeValue: string;
	} {
		const regionValue: IRegion = addEditForm.get('region')?.value;
		const isNorthAmerica = regionValue?.code?.toUpperCase() === 'RE3';
		const businessTypeValue: string = addEditForm.get('businessType')?.value;
		const taxationTypeValue: string = addEditForm.get('taxationType')?.value;

		return { isNorthAmerica, businessTypeValue, taxationTypeValue };
	}
}
