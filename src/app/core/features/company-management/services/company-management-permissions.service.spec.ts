import { TestBed } from '@angular/core/testing';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { COMPANY_STATUS } from 'app/shared/constants/company-management-general.constants';
import { ICompanyGeneralInfo } from 'app/core/features/company-management/models/company-general-info.model';

describe('CompanyManagementPermissionsService', () => {
    let service: CompanyManagementPermissionsService;
    let mockAccountService: Partial<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            hasAuthority: jest.fn().mockReturnValue(false),
            identity: jest.fn().mockResolvedValue({ authorities: [] })
        };

        TestBed.configureTestingModule({
            providers: [
                CompanyManagementPermissionsService,
                { provide: AccountService, useValue: mockAccountService }
            ]
        });

        service = TestBed.inject(CompanyManagementPermissionsService);
    });

    describe('getMostPermissiveRoleAvailable', () => {
        it('should return Company Supervisor role if the user is a supervisor', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
            });

            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            });
        });

        it('should return Company Contributor role if the user is a contributor', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });

            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
                label: 'Company Contributor'
            });
        });

        it('should return Location Size Manager role if the user has no supervisor or contributor role', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LOCATION_SIZE_MANAGER;
            });

            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            });
        });

        it('should return Company Supervisor role when user has both supervisor and contributor roles', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR || authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });

            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            });
        });
    });

    describe('isContributorOnPendingApproval', () => {
        it('should return true if user is a contributor and company is in pending approval status', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.NEW_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(true);
        });

        it('should return true if user is a contributor and company is in change pending approval status', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.CHANGE_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(true);
        });

        it('should return false if user is not a contributor', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
            });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.CHANGE_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });

        it('should return false if company request status is not pending approval', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.DRAFT } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });

        it('should return false if company request status is undefined', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockImplementation((authority: string) => {
                return authority === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
            });
            const company: ICompanyGeneralInfo = {} as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });

        it('should return false if getMostPermissiveRoleAvailable returns undefined', () => {
            (mockAccountService.hasAuthority as jest.Mock).mockReturnValue(false);
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.NEW_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });
    });
});
