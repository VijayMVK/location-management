import { Injectable, inject } from '@angular/core';
import { AccountService } from 'app/core/services/account.service';
import { LOCATION_LAYOUT_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { RoleChecker } from 'app/shared/interfaces';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { IPermissionService } from 'app/shared/models/permission-service.model';

@Injectable()
export class LocationLayoutPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
        return LOCATION_LAYOUT_PERMISSION_PRIORITY.find(authority => authority.value && roleChecker.hasRole(authority.value));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        return LocationLayoutPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService);
    }
}