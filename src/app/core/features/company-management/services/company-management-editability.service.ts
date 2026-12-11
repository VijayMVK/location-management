import { Injectable, inject } from '@angular/core';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { BehaviorSubject } from 'rxjs';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementEditabilityService {
    private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);

    private readonly requestDataSubject: BehaviorSubject<ICompanyDetails> = new BehaviorSubject<ICompanyDetails>(null);
    requestData$ = this.requestDataSubject.asObservable();

    isGroupEditable(requestData: ICompanyDetails): boolean {
        const isCompanySupervisor = this.companyManagementPermissionsService.getMostPermissiveRoleAvailable().value === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
        return !requestData.id || isCompanySupervisor || (!isCompanySupervisor && !requestData.alreadyInSubmitStatus);
    }

    isReportingActiveStatusEditable(): boolean {
        return this.companyManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
    }

    setRequestData(data: ICompanyDetails): void {
        this.requestDataSubject.next(data);
    }

    getRequestData(): ICompanyDetails {
        return this.requestDataSubject.value;
    }
}
