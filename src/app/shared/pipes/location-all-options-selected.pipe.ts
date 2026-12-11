import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { areAllLocationMultiselectOptionsSelected } from 'app/shared/utils/location-multiselect-selection.util';

@Pipe({
    name: 'locationAllOptionsSelected',
    pure: true,
    standalone: true
})
export class LocationAllOptionsSelectedPipe implements PipeTransform {
    private readonly locationManagementFormDataService = inject(LocationManagementFormDataService);

    transform(
        field: LocationAddEditFormField,
        requestData: ILocationDetails,
        addEditForm: UntypedFormGroup,
        numberOfTotalBrands: number,
        numberOfTotalFbBrands: number
    ): boolean {
        return areAllLocationMultiselectOptionsSelected(
            this.locationManagementFormDataService,
            field,
            requestData,
            addEditForm,
            numberOfTotalBrands,
            numberOfTotalFbBrands
        );
    }
}
