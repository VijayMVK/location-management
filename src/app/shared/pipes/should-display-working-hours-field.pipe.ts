import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'shouldDisplayWorkingHoursField',
    pure: true,
    standalone: true
})
export class ShouldDisplayWorkingHoursFieldPipe implements PipeTransform {
    private readonly locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);

    transform(field: LocationAddEditFormField, locationDetails: ILocationDetails): boolean {
        return (
            this.locationManagementApplicabilityService.isFieldApplicable(field, locationDetails) ||
            !!locationDetails[field.field]
        );
    }
}
