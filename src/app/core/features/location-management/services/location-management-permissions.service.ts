import { Injectable, inject } from '@angular/core';
import { AccountService } from 'app/core/services/account.service';
import { LOCATION_MANAGEMENT_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { IPermissionService } from 'app/shared/models/permission-service.model';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    getMostPermissiveRoleAvailable(): UserOptions {
        for (const authority of LOCATION_MANAGEMENT_PERMISSION_PRIORITY) {
            if (this.accountService.hasRole(authority.value)) {
                return authority;
            }
        }
    }

    isEditDisabled(requestStatus: string): boolean {
        return this.isContributorOnNewPendingApproval(requestStatus);
    }

    canAccessLocationModule(): boolean {
        return this.accountService.hasRole(USER_ROLE_TYPES.LOCATION_MANAGER) || this.accountService.hasRole(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);
    }

    isContributorOnNewPendingApproval(requestStatus: string): boolean {
        return (
            this.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_CONTRIBUTOR &&
            (requestStatus === REQUEST_STATUS.NEW_PENDING_APPROVAL || requestStatus === REQUEST_STATUS.CHANGE_PENDING_APPROVAL)
        );
    }
}
