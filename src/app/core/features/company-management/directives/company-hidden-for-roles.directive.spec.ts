import { TestBed } from '@angular/core/testing';
import { ViewContainerRef, TemplateRef } from '@angular/core';
import { CompanyHiddenForRolesDirective } from './company-hidden-for-roles.directive';
import { CompanyManagementPermissionsService } from '../services/company-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('CompanyHiddenForRolesDirective', () => {
    let directive: CompanyHiddenForRolesDirective;
    let mockPermissionsService: Partial<CompanyManagementPermissionsService>;
    let mockViewContainer: Partial<ViewContainerRef>;
    let mockTemplateRef: TemplateRef<unknown>;

    beforeEach(() => {
        mockPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        };

        mockViewContainer = {
            clear: jest.fn(),
            createEmbeddedView: jest.fn()
        };

        mockTemplateRef = {} as TemplateRef<unknown>;

        TestBed.configureTestingModule({
            providers: [
                CompanyHiddenForRolesDirective,
                { provide: CompanyManagementPermissionsService, useValue: mockPermissionsService },
                { provide: ViewContainerRef, useValue: mockViewContainer },
                { provide: TemplateRef, useValue: mockTemplateRef }
            ]
        });

        directive = TestBed.inject(CompanyHiddenForRolesDirective);
        directive.viewContainer = mockViewContainer as ViewContainerRef;
        directive.templateRef = mockTemplateRef;
    });

    it('should create the directive', () => {
        expect(directive).toBeTruthy();
    });

    describe('hideForRoles', () => {
        it('should clear viewContainer when user role is in the hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.COMPANY_GUEST];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.COMPANY_GUEST,
                label: 'Company Guest'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.clear).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).not.toHaveBeenCalled();
        });

        it('should create embedded view when user role is not in the hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.COMPANY_GUEST,
                label: 'Company Guest'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

        it('should create embedded view when mostPermissiveRole is undefined', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.COMPANY_GUEST];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue(undefined);

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

        it('should create embedded view when mostPermissiveRole value is undefined', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.COMPANY_GUEST];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: undefined,
                label: 'Unknown'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

        it('should clear viewContainer when user has Location Size Manager role and it is in hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.clear).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).not.toHaveBeenCalled();
        });

        it('should clear viewContainer when user role matches any role in the hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.COMPANY_GUEST, USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.COMPANY_GUEST,
                label: 'Company Guest'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.clear).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).not.toHaveBeenCalled();
        });

        it('should create embedded view when user has Company Supervisor role and it is not in hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.COMPANY_GUEST, USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

        it('should create embedded view when user has Company Contributor role and it is not in hide list', () => {
            directive.appCompanyHiddenForRoles = [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
                label: 'Company Contributor'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

        it('should handle empty hide list by creating embedded view', () => {
            directive.appCompanyHiddenForRoles = [];
            (mockPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({
                value: USER_ROLE_TYPES.COMPANY_GUEST,
                label: 'Company Guest'
            });

            directive.ngOnInit();

            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
            expect(mockViewContainer.createEmbeddedView).toHaveBeenCalledWith(mockTemplateRef);
            expect(mockViewContainer.clear).not.toHaveBeenCalled();
        });

    });
});
