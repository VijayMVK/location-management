import { Pipe, PipeTransform } from '@angular/core';
import { LOCATION_LAYOUT_ROLES } from 'app/shared/constants/user-types.constants';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';

@Pipe({
    name: 'hasLayoutAccess',
    pure: true,
    standalone: true
})
export class HasLayoutAccessPipe implements PipeTransform {
    transform(locationSqmData: ILocationSqmInfo, accountService: any): boolean {
        if (!locationSqmData?.location?.id || !accountService) {
            return false;
        }
        return accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES);
    }
}
