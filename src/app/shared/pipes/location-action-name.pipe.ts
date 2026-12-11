import { Pipe, PipeTransform } from '@angular/core';
import { LOCATION_ACTIONS } from 'app/shared/constants/location-management-general.constants';

@Pipe({
    name: 'locationActionName',
    pure: true,
    standalone: true
})
export class LocationActionNamePipe implements PipeTransform {
    transform(actionType: string): string {
        switch (actionType) {
            case LOCATION_ACTIONS.RETURN:
                return 'return';
            case LOCATION_ACTIONS.REJECT:
                return 'rejection';
            default:
                return '';
        }
    }
}
