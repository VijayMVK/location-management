import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';

@Pipe({
    name: 'isSaveDisabled',
    pure: false,
    standalone: true
})
export class IsSaveDisabledPipe implements PipeTransform {
  transform(form: FormGroup, mandatoryFields: string[]): boolean {
    return !mandatoryFields.every(field => {
      if (form.controls[field]?.hasValidator(Validators.required) && typeof form.controls[field]?.value !== 'boolean') {
        return !!form.controls[field]?.value;
      }
      return !form.controls[field]?.invalid;
    }
    );
  }
}
