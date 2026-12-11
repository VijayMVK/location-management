import { Pipe, PipeTransform } from '@angular/core';
import { ACTIVE_STATUS } from 'app/shared/constants/location-management-general.constants';

@Pipe({
    name: 'isCompanyActive',
    pure: true,
    standalone: true
})

export class IsCompanyActivePipe implements PipeTransform {
    transform(status: string): string {
        return status?.toUpperCase() === 'COMPLETE'
            ? ACTIVE_STATUS.ACTIVE.toLowerCase()
            : ACTIVE_STATUS.INACTIVE.toLowerCase();
    }
}
