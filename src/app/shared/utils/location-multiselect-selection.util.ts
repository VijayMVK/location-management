import { UntypedFormGroup } from '@angular/forms';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

export function areAllCategoriesSelected(
    formDataService: LocationManagementFormDataService,
    field: LocationAddEditFormField,
    requestData: ILocationDetails
): boolean {
    if (!formDataService[field.options] || !requestData[field.field]) {
        return false;
    }
    const selectedItemsIds = new Set(requestData[field.field].map((item: { id: number }) => item.id));
    return formDataService[field.options].every((item: { id: number }) => selectedItemsIds.has(item.id));
}

export function areAllFormMultiselectOptionsSelected(
    formDataService: LocationManagementFormDataService,
    field: LocationAddEditFormField,
    requestData: ILocationDetails,
    addEditForm: UntypedFormGroup,
    controlName: string,
    numberOfTotal: number
): boolean {
    if (!formDataService[field.options] || !requestData[field.field]) {
        return false;
    }
    const numberOfSelectedItems = addEditForm.controls[controlName]?.value?.length ?? 0;
    if (!numberOfTotal) {
        return false;
    }
    return numberOfSelectedItems === numberOfTotal;
}

export function areAllLocationMultiselectOptionsSelected(
    formDataService: LocationManagementFormDataService,
    field: LocationAddEditFormField,
    requestData: ILocationDetails,
    addEditForm: UntypedFormGroup,
    numberOfTotalBrands: number,
    numberOfTotalFbBrands: number
): boolean {
    switch (field.field) {
        case 'categories':
            return areAllCategoriesSelected(formDataService, field, requestData);
        case 'multiBrand':
            return areAllFormMultiselectOptionsSelected(
                formDataService,
                field,
                requestData,
                addEditForm,
                'multiBrand',
                numberOfTotalBrands
            );
        case 'fbMultiBrand':
            return areAllFormMultiselectOptionsSelected(
                formDataService,
                field,
                requestData,
                addEditForm,
                'fbMultiBrand',
                numberOfTotalFbBrands
            );
        default:
            return false;
    }
}

export function isLocationMultiselectOptionSelected(
    formDataService: LocationManagementFormDataService,
    field: LocationAddEditFormField,
    item: { id?: number; code?: string },
    requestData: ILocationDetails,
    addEditForm: UntypedFormGroup,
    numberOfTotalBrands: number,
    numberOfTotalFbBrands: number
): boolean {
    if (!requestData[field.field]) {
        return false;
    }

    switch (field.field) {
        case 'categories':
            return !!requestData[field.field].some((category: { code: string }) => category.code === item.code);
        case 'multiBrand':
            return (
                areAllFormMultiselectOptionsSelected(
                    formDataService,
                    field,
                    requestData,
                    addEditForm,
                    'multiBrand',
                    numberOfTotalBrands
                ) || !!requestData[field.field].includes(item.id)
            );
        case 'fbMultiBrand':
            return (
                areAllFormMultiselectOptionsSelected(
                    formDataService,
                    field,
                    requestData,
                    addEditForm,
                    'fbMultiBrand',
                    numberOfTotalFbBrands
                ) || !!requestData[field.field].includes(item.id)
            );
        default:
            return false;
    }
}
