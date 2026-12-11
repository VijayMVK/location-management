import { Injectable, inject } from '@angular/core';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { AccountService } from 'app/core/services/account.service';
import { IPermissionService } from 'app/shared/models/permission-service.model';
import { SELF_SERVICE_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { RoleChecker } from 'app/shared/interfaces';

@Injectable()
export class SelfServicePermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
        return SELF_SERVICE_PERMISSION_PRIORITY.find(authority => authority.value && roleChecker.hasRole(authority.value));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        return SelfServicePermissionsService.getMostPermissiveRoleAvailableBy(this.accountService);
    }
}
