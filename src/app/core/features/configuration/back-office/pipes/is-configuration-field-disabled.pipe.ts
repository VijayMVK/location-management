import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BackOfficeFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'isConfigurationFieldDisabled',
    standalone: true
})
export class IsConfigurationFieldDisabledPipe implements PipeTransform {

    transform(field: BackOfficeFormField, form: FormGroup, countryValue, id: number): boolean {
        if (!form || !field?.field) {
            return false;
        }

        if (field.parentField) {
            return form.controls?.[field.parentField]?.['controls']?.[field.field]?.disabled ?? false;
        } else {
            let disable = false;
            switch (field.field) {
                case 'country':
                    disable = !!id;
                    break;
                case 'company':
                case 'branch':
                    disable = !countryValue || !!id;
                    break;
            }
            return (disable || form.controls?.[field.field]?.disabled) ?? false;
        }
    }
}
