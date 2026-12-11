import { TestBed } from "@angular/core/testing";
import { PaxPermissionsService } from "./pax-permissions.service";
import { USER_ROLE_TYPES } from '../../../../shared/constants/user-types.constants';
import { AccountService } from '../../../services/account.service';
import { PAX_SUPERVISOR_ROLE_OPTION, PAX_CONTRIBUTOR_ROLE_OPTION, PAX_MANAGER_ROLE_OPTION } from '../../../../shared/constants/user-options.constants';

describe('Pax Permissions Service', () => {
    let service: PaxPermissionsService;
    let accountServiceMock: { hasRole: jest.Mock };

    beforeEach(async () => {
        accountServiceMock = {
            hasRole: jest.fn()
        };

        await TestBed.configureTestingModule({
            providers: [
                PaxPermissionsService,
                { provide: AccountService, useValue: accountServiceMock }
            ]
        }).compileComponents();

        service = TestBed.inject(PaxPermissionsService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('mostPermissiveRoleAvailable should be pax supervisor', () => {
        accountServiceMock.hasRole.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_SUPERVISOR);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toEqual(PAX_SUPERVISOR_ROLE_OPTION);
    });

    it('mostPermissiveRoleAvailable should be pax contributor', () => {
        accountServiceMock.hasRole.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_CONTRIBUTOR);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toEqual(PAX_CONTRIBUTOR_ROLE_OPTION);
    });

    it('mostPermissiveRoleAvailable should be pax manager', () => {
        accountServiceMock.hasRole.mockImplementation((role: string) => role === USER_ROLE_TYPES.PAX_MANAGER);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toEqual(PAX_MANAGER_ROLE_OPTION);
    });

    it('mostPermissiveRoleAvailable should prioritize supervisor over other roles', () => {
        accountServiceMock.hasRole.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.PAX_MANAGER || role === USER_ROLE_TYPES.PAX_SUPERVISOR
        );

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toEqual(PAX_SUPERVISOR_ROLE_OPTION);
    });

    it('mostPermissiveRoleAvailable should be undefined when no pax role exists', () => {
        accountServiceMock.hasRole.mockReturnValue(false);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toBeUndefined();
    });
});