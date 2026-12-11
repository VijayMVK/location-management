import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'fieldLabelWithMandatoryStar',
    pure: true,
    standalone: true
})
export class FieldLabelWithMandatoryStarPipe implements PipeTransform {
    transform(field: LocationAddEditFormField | { label?: string }): string {
        const label = field?.label ?? '';
        return `${label}<span class="red">*</span>`;
    }
}
