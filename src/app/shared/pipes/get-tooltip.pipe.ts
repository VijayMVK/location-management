import { Pipe, PipeTransform } from '@angular/core';
import { isShopSizeDisabled } from 'app/shared/utils/shop-size-utils';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';

@Pipe({
    name: 'getTooltip',
    pure: true,
    standalone: true
})
export class GetTooltipPipe implements PipeTransform {
    transform(
        locationSqmData: ILocationSqmInfo,
        locationManagementPermissionsService,
        helperService
    ): string {
        const isShopSizeDisabledResult = isShopSizeDisabled(
            locationSqmData,
            locationManagementPermissionsService,
            helperService
        );

        return isShopSizeDisabledResult
            ? 'The value change for this field is disabled. You can contact a Supervisor for any changes needed.'
            : '';
    }
}
