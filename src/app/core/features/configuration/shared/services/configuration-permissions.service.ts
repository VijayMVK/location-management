import { Injectable, inject } from '@angular/core';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { CONFIGURATION_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { AccountService } from 'app/core/services/account.service';
import { IPermissionService } from 'app/shared/models/permission-service.model';

@Injectable({
    providedIn: 'root'
})
export class ConfigurationPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    getMostPermissiveRoleAvailable(): UserOptions {
        return CONFIGURATION_PERMISSION_PRIORITY.find(authority => this.accountService.hasAuthority(authority?.value));
    }

    isHiddenForMostPermissiveRole(rolesList: string[]): boolean {
        const mostPermissiveRole = this.getMostPermissiveRoleAvailable();
        return rolesList.includes(mostPermissiveRole?.value);
    }
}
