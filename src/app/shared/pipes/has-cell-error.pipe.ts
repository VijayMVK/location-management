import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { IFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Pipe({
    name: 'hasCellError',
    pure: true,
    standalone: true
})
export class HasCellErrorPipe implements PipeTransform {
    transform(
        field: IFormField,
        errors: IRowError[] | null,
        form: UntypedFormGroup
    ): boolean {
        return !!errors && Array.isArray(errors) &&
            !!errors.some(error => error.fieldName === field.field);
    }
}
