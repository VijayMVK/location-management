import { Injectable, inject } from '@angular/core';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { PAX_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { AccountService } from 'app/core/services/account.service';
import { IPermissionService } from 'app/shared/models/permission-service.model';
import { RoleChecker } from 'app/shared/interfaces/';

@Injectable()
export class PaxPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
        return PAX_PERMISSION_PRIORITY.find(authority => authority.value && roleChecker.hasRole(authority.value));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        return PaxPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService);
    }
}

