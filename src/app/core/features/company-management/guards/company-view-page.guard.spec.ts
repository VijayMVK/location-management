import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CompanyManagementAddEditService } from 'app/core/features/company-management/services/company-management-add-edit.service';
import { HelperService } from 'app/core/services/helper.service';
import { DATA_VALIDATION } from 'app/shared/constants/company-management-general.constants';
import { CompanyViewPageGuard } from './company-view-page.guard';

describe('CompanyViewPageGuard', () => {
    let guard: CompanyViewPageGuard;
    let companyManagementAddEditService: jest.Mocked<CompanyManagementAddEditService>;
    let helperService: jest.Mocked<HelperService>;
    let route: ActivatedRouteSnapshot;

    beforeEach(() => {
        companyManagementAddEditService = {
            getCompanyDetails: jest.fn(),
        } as unknown as jest.Mocked<CompanyManagementAddEditService>;

        helperService = {
            triggerSnackBar: jest.fn(),
        } as unknown as jest.Mocked<HelperService>;

        TestBed.configureTestingModule({
            providers: [
                CompanyViewPageGuard,
                { provide: CompanyManagementAddEditService, useValue: companyManagementAddEditService },
                { provide: HelperService, useValue: helperService },
            ],
        });

        route = {
            params: {
                id: '123',
            },
        } as unknown as ActivatedRouteSnapshot;

        guard = TestBed.inject(CompanyViewPageGuard);
    });

    it('should return true when getCompanyDetails returns {company/id/details}', done => {
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(of({}));
        guard.canActivate(route).subscribe(result => {
            expect(result).toBe(true);
            expect(companyManagementAddEditService.getCompanyDetails).toHaveBeenCalledWith('123');
            expect(helperService.triggerSnackBar).not.toHaveBeenCalled();
            done();
        });
    });

    it('should return false and display error when getCompanyDetails fails', done => {
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(throwError(() => new Error('Company has invalid fields.')));
        guard.canActivate(route).subscribe(result => {
            expect(result).toBe(false);
            expect(companyManagementAddEditService.getCompanyDetails).toHaveBeenCalledWith('123');
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(DATA_VALIDATION, 10, 'dismissable');
            done();
        });
    });
});
