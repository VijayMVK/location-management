import {LocationManagementPermissionsService} from 'app/core/features/location-management/services/location-management-permissions.service';
import {USER_ROLE_TYPES} from 'app/shared/constants/user-types.constants';
import {REQUEST_STATUS} from 'app/shared/constants/location-management-general.constants';
import { TestBed } from '@angular/core/testing';
import { AccountService } from 'app/core/services/account.service';
import { LOCATION_MANAGEMENT_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('LocationManagementPermissionsService', () => {
    let service: LocationManagementPermissionsService;
    let accountServiceMock: { hasRole: jest.Mock };

    const createService = (roles: string[] = []) => {
        accountServiceMock = {
            hasRole: jest.fn((role: string) => roles.includes(role))
        };
        TestBed.configureTestingModule({
            providers: [
                LocationManagementPermissionsService,
                 provideHttpClient(),
                 provideHttpClientTesting(),
                 { provide: AccountService, useValue: accountServiceMock }
                ]
        }).compileComponents();
        service = TestBed.inject(LocationManagementPermissionsService);
    };

    afterEach(() => {
        sessionStorage.clear();
        jest.restoreAllMocks();
    });

    it.each([
        { role: USER_ROLE_TYPES.LOCATION_SUPERVISOR, label: 'Location Supervisor' },
        { role: USER_ROLE_TYPES.LOCATION_MANAGER, label: 'Location Manager' },
        { role: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR, label: 'Location Contributor' },
        { role: USER_ROLE_TYPES.LOCATION_GUEST, label: 'Location Guest' }
    ])('should return correct role for $role', ({ role, label }) => {
        createService([role]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual({ value: role, label });
    });

    it('should return LOCATION_SIZE_MANAGER role when role is present and no higher location role matched', () => {
        createService([USER_ROLE_TYPES.LOCATION_SIZE_MANAGER]);

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
            label: 'Location Size Manager'
        });
    });

    it('should return null if no matching roles', () => {
        createService([]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual(undefined);
    });

    it('should respect permissivity priority when multiple roles exist', () => {
        createService([USER_ROLE_TYPES.LOCATION_GUEST, USER_ROLE_TYPES.LOCATION_MANAGER, USER_ROLE_TYPES.LOCATION_SUPERVISOR]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual(LOCATION_MANAGEMENT_PERMISSION_PRIORITY[0]);
    });

    it('should return matching most permissive role value', () => {
        createService([USER_ROLE_TYPES.LOCATION_MANAGER]);
        expect(service.getMostPermissiveRoleAvailable()?.value).toBe(USER_ROLE_TYPES.LOCATION_MANAGER);
    });

    it('isEditDisabled returns true for contributor with NEW_PENDING_APPROVAL', () => {
        createService([USER_ROLE_TYPES.LOCATION_CONTRIBUTOR]);
        expect(service.isEditDisabled(REQUEST_STATUS.NEW_PENDING_APPROVAL)).toBe(true);
    });

    it('isEditDisabled returns false for other roles', () => {
        createService([USER_ROLE_TYPES.LOCATION_MANAGER]);
        expect(service.isEditDisabled(REQUEST_STATUS.NEW_PENDING_APPROVAL)).toBe(false);
    });

    it('canAccessLocationModule returns true if user is LOCATION_MANAGER or LOCATION_CONTRIBUTOR', () => {
        createService([USER_ROLE_TYPES.LOCATION_CONTRIBUTOR]);
        expect(service.canAccessLocationModule()).toBe(true);
    });

    it('canAccessLocationModule returns false if no roles', () => {
        createService([]);
        expect(service.canAccessLocationModule()).toBe(false);
    });

    it('isContributorOnNewPendingApproval returns true when conditions match', () => {
        createService([USER_ROLE_TYPES.LOCATION_CONTRIBUTOR]);
        expect(service.isContributorOnNewPendingApproval(REQUEST_STATUS.CHANGE_PENDING_APPROVAL)).toBe(true);
    });

    it('isContributorOnNewPendingApproval returns false when conditions do not match', () => {
        createService([USER_ROLE_TYPES.LOCATION_MANAGER]);
        expect(service.isContributorOnNewPendingApproval(REQUEST_STATUS.CHANGE_PENDING_APPROVAL)).toBe(false);
    });
});
