import { Pipe, PipeTransform } from '@angular/core';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { LOCATION_TYPES } from 'app/shared/constants/location-management-form.constants';

@Pipe({
    name: 'isTradingOrNonTradingArea',
    pure: true,
    standalone: true
})
export class IsTradingOrNonTradingAreaPipe implements PipeTransform {
    transform(locationSqmData: ILocationSqmInfo): boolean {
        if (!locationSqmData?.location) {
            return false;
        }
        return [LOCATION_TYPES.TRADING_AREA, LOCATION_TYPES.NON_TRADING_AREA].includes(locationSqmData.location.locationType);
    }
}
