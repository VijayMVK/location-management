import { Injectable, inject } from '@angular/core';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { COMPANY_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { AccountService } from 'app/core/services/account.service';
import { IPermissionService } from 'app/shared/models/permission-service.model';
import { ICompanyGeneralInfo } from 'app/core/features/company-management/models/company-general-info.model';
import { COMPANY_STATUS } from 'app/shared/constants/company-management-general.constants';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementPermissionsService implements IPermissionService {
    accountService: AccountService = inject(AccountService);

    getMostPermissiveRoleAvailable(): UserOptions {
        return COMPANY_PERMISSION_PRIORITY.find(authority => this.accountService.hasAuthority(authority?.value));
    }

    isContributorOnPendingApproval(company: ICompanyGeneralInfo): boolean {
        const pendingApprovals = [COMPANY_STATUS.NEW_PENDING_APPROVAL, COMPANY_STATUS.CHANGE_PENDING_APPROVAL];
        const mostPermissiveRoleAvailable = this.getMostPermissiveRoleAvailable();
        const isContributor = mostPermissiveRoleAvailable?.value === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
        return isContributor && pendingApprovals.includes(company?.requestStatus);
    }
}
