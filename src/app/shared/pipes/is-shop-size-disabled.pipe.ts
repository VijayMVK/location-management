import { Pipe, PipeTransform } from '@angular/core';
import { isShopSizeDisabled as isShopSizeDisabledUtil } from 'app/shared/utils/shop-size-utils';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';

@Pipe({
    name: 'isShopSizeDisabled',
    pure: true,
    standalone: true
})
export class IsShopSizeDisabledPipe implements PipeTransform {
    transform(
        locationSqmData: ILocationSqmInfo,
        locationManagementPermissionsService,
        helperService
    ): boolean {
        return isShopSizeDisabledUtil(locationSqmData, locationManagementPermissionsService, helperService);
    }
}
