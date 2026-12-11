import { ILocationSqmInfo } from "app/shared/models/location-sqm-info.model";
import { USER_ROLE_TYPES } from "app/shared/constants/user-types.constants";
import { LOCATION_STATUS } from "app/shared/constants/location-management-form.constants";

export function isShopSizeDisabled(
    locationSqmData: ILocationSqmInfo,
    locationManagementPermissionsService,
    helperService
): boolean {
    if (!locationSqmData?.location) {
        return false;
    }

    // Check if location status is closed
    const locationStatus = helperService?.getCode(locationSqmData?.location?.locationStatus);
    const isLocationStatusClosed = locationStatus === LOCATION_STATUS.CLOSED;

    // Check if user is location supervisor
    const userRole = locationManagementPermissionsService?.getMostPermissiveRoleAvailable()?.value;
    const isLocationSupervisor = userRole === USER_ROLE_TYPES.LOCATION_SUPERVISOR;

    return isLocationStatusClosed && !isLocationSupervisor;
}
