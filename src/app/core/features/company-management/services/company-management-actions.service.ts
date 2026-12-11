import { Injectable, inject } from '@angular/core';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { COMPANY_STATUSES_APPROVE_VISIBLE, COMPANY_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE } from 'app/core/features/company-management/costants/company-management-actions.constants';

@Injectable()
export class CompanyManagementActionsService {
    private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);


    isSubmitForApprovalVisible(requestData: ICompanyDetails): boolean {
        const isCompanyContributor = this.companyManagementPermissionsService.getMostPermissiveRoleAvailable().value === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
        return ((!requestData.requestStatus || COMPANY_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE.includes(requestData?.requestStatus)) && isCompanyContributor);
    }

    isApproveVisible(requestData: ICompanyDetails): boolean {
        const isCompanySupervisor = this.companyManagementPermissionsService.getMostPermissiveRoleAvailable().value === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
        return ((!requestData.requestStatus || COMPANY_STATUSES_APPROVE_VISIBLE.includes(requestData?.requestStatus)) && isCompanySupervisor);
    }
}
