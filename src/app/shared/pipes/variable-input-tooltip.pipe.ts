import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'variableInputTooltip',
    pure: true,
    standalone: true
})
export class VariableInputTooltipPipe implements PipeTransform {
    transform(actionType: string, field: LocationAddEditFormField): string {
        let action: string;
        switch (actionType) {
            case 'Select':
                action = 'Select an Existing';
                break;
            case 'Add':
                action = 'Add a New';
                break;
            default:
                return '';
        }
        return `Switch to ${action} ${field.label}`;
    }
}
