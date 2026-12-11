import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'isFieldDisabledTransit',
    pure: true,
    standalone: true,
})
export class IsFieldDisabledTransit implements PipeTransform {

    transform(fieldName: string, isDisabled: boolean, countryValue): boolean {
        if (!fieldName) {
            return false;
        }

        switch (fieldName) {
            case 'description':
                return isDisabled;
            case 'cities':
                return isDisabled || !countryValue;

            case 'terminals':
                return false;

            default:
                return isDisabled ?? false;
        }
    }
}
