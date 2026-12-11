import { Pipe, PipeTransform } from '@angular/core';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';

@Pipe({
    name: 'locationStatus',
    standalone: true
})
export class LocationStatusPipe implements PipeTransform {
    transform(locationStatus: string): string {
        if (!locationStatus) {
            return null;
        }
        switch (locationStatus) {
            case LOCATION_STATUS.CLOSED:
                return 'closed';
            case LOCATION_STATUS.OPEN:
                return 'open';
            case LOCATION_STATUS.SEASONAL:
                return 'seasonal';
            case LOCATION_STATUS.PLANNED:
                return 'planned';
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return 'temporary-closed';
            case LOCATION_STATUS.EVENT_SHOP:
                return 'event-shop';
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return 'na';
            default:
                return 'na';
        }
    }
}
