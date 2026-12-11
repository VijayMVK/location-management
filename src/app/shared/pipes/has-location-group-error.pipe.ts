import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationFormSection } from 'app/shared/models/form-section.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Pipe({
    name: 'hasLocationGroupError',
    pure: true,
    standalone: true
})
export class HasLocationGroupErrorPipe implements PipeTransform {
    private readonly locationFormService = inject(LocationFormService);

    transform(section: LocationFormSection, formErrors: IRowError[]): boolean {
        return this.locationFormService.hasErrorOnGroup(section, formErrors);
    }
}
