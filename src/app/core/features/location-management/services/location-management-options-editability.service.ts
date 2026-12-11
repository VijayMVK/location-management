import { Injectable, inject } from '@angular/core';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import {
    AVAILABLE_STATUSES_FOR_CLOSED_LOCATION,
    AVAILABLE_STATUSES_FOR_EVENT_SHOP_LOCATION,
    AVAILABLE_STATUSES_FOR_NOT_APPLICABLE_LOCATION,
    AVAILABLE_STATUSES_FOR_OPEN_LOCATION,
    AVAILABLE_STATUSES_FOR_PLANNED_LOCATION,
    AVAILABLE_STATUSES_FOR_SEASONAL_LOCATION,
    AVAILABLE_STATUSES_FOR_TEMPORARY_CLOSED_LOCATION
} from 'app/shared/constants/location-management-dropdown-options-editability.constants';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationDetails } from 'app/shared/models/location-details.model';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementOptionsEditabilityService {
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);

    isLocationStatusOptionDisabled(requestData: ILocationDetails, option: string): boolean {
        const lastLocationStatus = requestData.lastLocationStatus;

        if (
            !lastLocationStatus ||
            !requestData.alreadyInSubmitStatus ||
            this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR
        ) {
            return false;
        }

        switch (lastLocationStatus) {
            case LOCATION_STATUS.OPEN:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_OPEN_LOCATION, option);
            case LOCATION_STATUS.CLOSED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_CLOSED_LOCATION, option);
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_TEMPORARY_CLOSED_LOCATION, option);
            case LOCATION_STATUS.PLANNED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_PLANNED_LOCATION, option);
            case LOCATION_STATUS.EVENT_SHOP:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_EVENT_SHOP_LOCATION, option);
            case LOCATION_STATUS.SEASONAL:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_SEASONAL_LOCATION, option);
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_NOT_APPLICABLE_LOCATION, option);
        }
    }

    private isOptionAvailable(constant: string[], option: string): boolean {
        return constant.includes(option);
    }
}
