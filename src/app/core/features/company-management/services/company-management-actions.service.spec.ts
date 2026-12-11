import { TestBed } from '@angular/core/testing';
import { CompanyManagementActionsService } from './company-management-actions.service';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { COMPANY_STATUSES_APPROVE_VISIBLE, COMPANY_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE } from 'app/core/features/company-management/costants/company-management-actions.constants';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';

describe('CompanyManagementActionsService', () => {
    let service: CompanyManagementActionsService;
    let permissionsServiceMock: jest.Mocked<CompanyManagementPermissionsService>;

    beforeEach(() => {
        const permissionsService = {
            getMostPermissiveRoleAvailable: jest.fn(),
        } as unknown as jest.Mocked<CompanyManagementPermissionsService>;

        TestBed.configureTestingModule({
            providers: [
                CompanyManagementActionsService,
                { provide: CompanyManagementPermissionsService, useValue: permissionsService },
            ],
        });

        service = TestBed.inject(CompanyManagementActionsService);
        permissionsServiceMock = TestBed.inject(
            CompanyManagementPermissionsService
        ) as jest.Mocked<CompanyManagementPermissionsService>;
    });

    describe('isSubmitForApprovalVisible', () => {
        it('should return true if the user is a company contributor and the request status is valid', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
            });
            const requestData: ICompanyDetails = { requestStatus: COMPANY_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE[0] };
            expect(service.isSubmitForApprovalVisible(requestData)).toBe(true);
        });

        it('should return false if the user is not a company contributor', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: 'OTHER_ROLE',
            });
            const requestData: ICompanyDetails = { requestStatus: COMPANY_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE[0] };
            expect(service.isSubmitForApprovalVisible(requestData)).toBe(false);
        });

        it('should return false if the request status is not valid', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
            });
            const requestData: ICompanyDetails = { requestStatus: 'INVALID_STATUS' };
            expect(service.isSubmitForApprovalVisible(requestData)).toBe(false);
        });
    });

    describe('isApproveVisible', () => {
        it('should return true if the user is a company supervisor and the request status is valid', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
            });
            const requestData: ICompanyDetails = { requestStatus: COMPANY_STATUSES_APPROVE_VISIBLE[0] };
            expect(service.isApproveVisible(requestData)).toBe(true);
        });

        it('should return false if the user is not a company supervisor', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: 'OTHER_ROLE',
            });
            const requestData: ICompanyDetails = { requestStatus: COMPANY_STATUSES_APPROVE_VISIBLE[0] };
            expect(service.isApproveVisible(requestData)).toBe(false);
        });

        it('should return false if the request status is not valid', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
            });
            const requestData: ICompanyDetails = { requestStatus: 'INVALID_STATUS' };
            expect(service.isApproveVisible(requestData)).toBe(false);
        });
    });
});
