import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';

@Pipe({
    name: 'locationRelationDisplay',
    standalone: true
})
export class LocationRelationDisplayPipe implements PipeTransform {
    transform(field: LocationAddEditFormField, locationDetails: ILocationDetails): string {
        const containerName = field?.fieldContainer;
        const fieldName = field?.field;

        if (!containerName || !fieldName) {
            return '';
        }

        const value = locationDetails?.[containerName]?.[fieldName];

        if (field?.inputType === 'groupOfLocationRelationInputTexts') {
            const children = Array.isArray(value) ? value : [];
            return children.map(child => child?.linkedLocationName).join('; ');
        }

        return value?.[0]?.linkedLocationName || '';
    }
}
