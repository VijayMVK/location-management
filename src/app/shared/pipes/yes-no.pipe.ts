import { Pipe, PipeTransform } from '@angular/core';
import {
    AIRPORT_OPERATING_HOURS_LABEL,
    AIRPORT_OPERATING_HOURS_VALUE
} from 'app/shared/constants/binary-options.constants';

@Pipe({
    name: 'yesNo',
    standalone: true
})
export class YesNoPipe implements PipeTransform {
    transform(value, emptyLabel?: string) {
        if (value === true) {
            return 'Yes';
        } else if (value === false) {
            return 'No';
        } else if (value === AIRPORT_OPERATING_HOURS_VALUE) {
            return AIRPORT_OPERATING_HOURS_LABEL;
        } else if ((value === null || value === undefined) && emptyLabel !== undefined) {
            return emptyLabel;
        }
        return value;
    }
}
