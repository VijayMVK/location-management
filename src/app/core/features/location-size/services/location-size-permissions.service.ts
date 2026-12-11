import { Injectable, inject } from '@angular/core';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LOCATION_SIZE_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { AccountService } from 'app/core/services/account.service';
import { IPermissionService } from 'app/shared/models/permission-service.model';
import { RoleChecker } from 'app/shared/interfaces';

@Injectable()
export class LocationSizePermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
        return LOCATION_SIZE_PERMISSION_PRIORITY.find(authority => authority.value && roleChecker.hasRole(authority.value));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        return LocationSizePermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null;
    }

    static isLocationSizeManager(accountService: AccountService): boolean {
        return accountService.hasRole(USER_ROLE_TYPES.LOCATION_SIZE_MANAGER);
    }
}
