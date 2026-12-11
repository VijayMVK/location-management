import { TestBed } from '@angular/core/testing';
import { CompanyManagementEditabilityService } from './company-management-editability.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';

describe('CompanyManagementEditabilityService', () => {
  let service: CompanyManagementEditabilityService;
  let mockPermissionsService: jest.Mocked<CompanyManagementPermissionsService>;

  beforeEach(() => {
    mockPermissionsService = {
      getMostPermissiveRoleAvailable: jest.fn(),
    } as unknown as jest.Mocked<CompanyManagementPermissionsService>;

    TestBed.configureTestingModule({
      providers: [
        CompanyManagementEditabilityService,
        { provide: CompanyManagementPermissionsService, useValue: mockPermissionsService },
      ],
    });
    service = TestBed.inject(CompanyManagementEditabilityService);
  });

  describe('isGroupEditable', () => {
    it('should return true if user is a supervisor and alreadyInSubmitStatus is true', () => {
      const requestData: ICompanyDetails = { id: 100, alreadyInSubmitStatus: true } as ICompanyDetails;
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR });
      expect(service.isGroupEditable(requestData)).toBe(true);
    });

    it('should return true if user is a supervisor and alreadyInSubmitStatus is false', () => {
      const requestData: ICompanyDetails = { id: 100, alreadyInSubmitStatus: false } as ICompanyDetails;
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR });
      expect(service.isGroupEditable(requestData)).toBe(true);
    });

    it('should return true if user is a contributor and alreadyInSubmitStatus is false', () => {
      const requestData: ICompanyDetails = { id: 100, alreadyInSubmitStatus: false } as ICompanyDetails;
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
      expect(service.isGroupEditable(requestData)).toBe(true);
    });

    it('should return false if user is a contributor and alreadyInSubmitStatus is true', () => {
      const requestData: ICompanyDetails = { id: 100, alreadyInSubmitStatus: true } as ICompanyDetails;
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
      expect(service.isGroupEditable(requestData)).toBe(false);
    });
  });

  describe('isReportingActiveStatusEditable', () => {
    it('should return true if user is a supervisor and id presented', () => {
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR });
      expect(service.isReportingActiveStatusEditable()).toBe(true);
    });

    it('should return false if user is a contributor', () => {
      mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
      expect(service.isReportingActiveStatusEditable()).toBe(false);
    });
  });

  it('should update requestData when setRequestData is called', () => {
    const companyData: ICompanyDetails = { id: 11, group: 'SomeGroup' };
    service.setRequestData(companyData);
    expect(service.getRequestData()).toEqual(companyData);
  });

  it('should return the correct value from getRequestData', () => {
    const companyData: ICompanyDetails = { id: 11, group: 'SomeGroup' };
    expect(service.getRequestData()).toBeNull();
    service.setRequestData(companyData);
    expect(service.getRequestData()).toEqual(companyData);
  });
});
