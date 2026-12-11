import { Injectable, inject } from '@angular/core';
import { AccountService } from 'app/core/services/account.service';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { LOCATION_LOYALTY_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { IPermissionService } from 'app/shared/models/permission-service.model';

@Injectable({
    providedIn: 'root'
})
export class LocationLoyaltyPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    getMostPermissiveRoleAvailable(): UserOptions {
        for (const authority of LOCATION_LOYALTY_PERMISSION_PRIORITY) {
            if (this.accountService.hasAuthority(authority.value)) {
                return authority;
            }
        }
    }
}
