import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'fieldHasValue',
    standalone: true
})
export class FieldHasValuePipe implements PipeTransform {
    transform(controlValue): boolean {
        return controlValue != null;
    }
}
