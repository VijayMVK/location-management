import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { CompanyManagementAddEditService } from 'app/core/features/company-management/services/company-management-add-edit.service';
import { HelperService } from 'app/core/services/helper.service';
import { DATA_VALIDATION } from 'app/shared/constants/company-management-general.constants';

@Injectable({
    providedIn: 'root',
})
export class CompanyViewPageGuard {
    private readonly helperService = inject(HelperService);
    private readonly companyManagementAddEditService = inject(CompanyManagementAddEditService);


    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> {
        const id: number = next?.params?.id;

        return this.companyManagementAddEditService.getCompanyDetails(id).pipe(
            map(() => {
                return true;
            }),
            catchError(error => {
                if (error?.message) {
                    this.helperService.triggerSnackBar(DATA_VALIDATION, 10, 'dismissable');
                }
                return of(false);
            }),
        );
    }
}
