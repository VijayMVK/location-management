import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { TransitLocationFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'showFieldForDescriptionEdit',
    pure: true,
    standalone: true
})
export class ShowFieldForDescriptionEditPipe implements PipeTransform {
    transform(field: TransitLocationFormField, requestData?: ITransitLocation, form?: FormGroup): boolean {
        const isNameField = field?.field === 'name';
        const isDescriptionDirty = requestData?.userUpdated || form?.controls?.['description']?.dirty;
        return !(isNameField && isDescriptionDirty);
    }
}


