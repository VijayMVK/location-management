import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ConfigurationFormService } from 'app/core/features/configuration/configuration-form.service';
import { CityFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'getFieldError',
    pure: false,
    standalone: true
})
export class GetFieldErrorPipe implements PipeTransform {
    private readonly configFormService = inject(ConfigurationFormService);


    transform(
        field: CityFormField,
        errors: any,
        isEntityExistent: boolean,
        addEditForm: UntypedFormGroup,
        index?: number
    ): string | null {
        if (field.inputType === 'multiple-lines' && index === undefined) {
            return null;
        }

        const backendFieldError = this.configFormService.getCellErrorMessage(field, errors, addEditForm, index);
        const hasFrontendError = this.configFormService.hasFormValidationErrors(field, isEntityExistent, index);
        const frontendFieldError = this.configFormService.getFormValidationErrors(field, index);

        if (backendFieldError) {
            return backendFieldError;
        } else if (hasFrontendError) {
            return frontendFieldError;
        }
        return null;
    }
}
