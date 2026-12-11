import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { isLocationMultiselectOptionSelected } from 'app/shared/utils/location-multiselect-selection.util';

@Pipe({
    name: 'locationOptionSelected',
    pure: true,
    standalone: true
})
export class LocationOptionSelectedPipe implements PipeTransform {
    private readonly locationManagementFormDataService = inject(LocationManagementFormDataService);

    transform(
        field: LocationAddEditFormField,
        item: { id?: number; code?: string },
        requestData: ILocationDetails,
        addEditForm: UntypedFormGroup,
        numberOfTotalBrands: number,
        numberOfTotalFbBrands: number
    ): boolean {
        return isLocationMultiselectOptionSelected(
            this.locationManagementFormDataService,
            field,
            item,
            requestData,
            addEditForm,
            numberOfTotalBrands,
            numberOfTotalFbBrands
        );
    }
}
