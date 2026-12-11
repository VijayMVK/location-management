import { Pipe, PipeTransform } from '@angular/core';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';

@Pipe({
    name: 'editableInputFieldProperty',
    pure: true,
    standalone: true
})
export class EditableInputFieldPropertyPipe implements PipeTransform {
    transform(
        field: ILocationSizeRightPanelField | ILocationSqmCategory | ILocationSizeValue,
        panelSection: string,
        property: string
    ): string {
        if (!field || !property) return '';

        switch (panelSection) {
            case 'locationSqmCategories':
                return (field as ILocationSqmCategory)?.category?.[property] ?? '';
            case 'otherFohSqm':
            case 'bohSqm':
            case 'unmappedSpace':
                if (property === 'label') return (field as ILocationSizeRightPanelField)?.fieldLabel ?? '';
                return (field as ILocationSizeRightPanelField)?.[property] ?? '';
            case 'fbProperty':
                return (field as ILocationSizeValue)?.property?.name;
            default:
                return '';
        }
    }
}
