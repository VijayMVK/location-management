import { Injectable, Pipe, PipeTransform } from '@angular/core';
import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';

@Pipe({
    name: 'unitConversion',
    standalone: true
})
@Injectable({
    providedIn: 'root'
})
export class UnitConversionPipe implements PipeTransform {
    transform(value: number, currentUnit: string, expectedUnit: string): number {
        const conversionValueMeterToFoot = 10.7639104;

        if (currentUnit === expectedUnit) {
            return value;
        }
        if (currentUnit === SQM_VALUE && expectedUnit === SQFT_VALUE) {
            return value * conversionValueMeterToFoot;
        }
        if (currentUnit === SQFT_VALUE && expectedUnit === SQM_VALUE) {
            return value / conversionValueMeterToFoot;
        }
        return null;
    }
}
