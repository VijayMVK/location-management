import { Pipe, PipeTransform, inject } from '@angular/core';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { ICompanyGeneralInfo } from 'app/core/features/company-management/models/company-general-info.model';

@Pipe({
    name: 'disableCompanyEdit',
    standalone: true
})
export class DisableCompanyEditPipe implements PipeTransform {
    private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);


    transform(company: ICompanyGeneralInfo): boolean {
        return this.companyManagementPermissionsService.isContributorOnPendingApproval(company);
    }
}
