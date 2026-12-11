import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { DisableCompanyEditPipe } from './company-management-edit-disable.pipe';
import { ICompanyGeneralInfo } from 'app/core/features/company-management/models/company-general-info.model';
import { TestBed } from '@angular/core/testing';
jest.mock('app/core/features/company-management/services/company-management-permissions.service');

describe('DisableCompanyEditPipe', () => {
    let pipe: DisableCompanyEditPipe;
    let companyManagementPermissionsService: jest.Mocked<CompanyManagementPermissionsService>;

    beforeEach(() => {
        companyManagementPermissionsService = {
            isContributorOnPendingApproval: jest.fn()
        } as unknown as jest.Mocked<CompanyManagementPermissionsService>;

        TestBed.configureTestingModule({
            providers: [DisableCompanyEditPipe, {provide: CompanyManagementPermissionsService, useValue: companyManagementPermissionsService}]
        }).compileComponents();

        pipe = TestBed.inject(DisableCompanyEditPipe);
    });

    it('should return true if contributor is on pending approval', () => {
        const company: ICompanyGeneralInfo = { id: 1, name: 'Test Company' };
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(true);
        expect(pipe.transform(company)).toBe(true);
    });

    it('should return false if contributor is not on pending approval', () => {
        const company: ICompanyGeneralInfo = { id: 2, name: 'Another Company' };
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(false);
        expect(pipe.transform(company)).toBe(false);
    });
});
