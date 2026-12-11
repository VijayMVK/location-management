import { TestBed } from "@angular/core/testing";
import { SelfServicePermissionsService } from "./self-service-permissions.service";
import { USER_ROLE_TYPES } from '../../../../shared/constants/user-types.constants';
import { AccountService } from '../../../services/account.service';
import { SELF_SERVICE_REPORTING_ROLE_OPTION } from '../../../../shared/constants/user-options.constants';

describe('Self Service Permissions Service', () => {
    let service: SelfServicePermissionsService;
    let accountServiceMock: { hasRole: jest.Mock };

    beforeEach(async () => {
        accountServiceMock = {
            hasRole: jest.fn()
        };

        await TestBed.configureTestingModule({
            providers: [
                SelfServicePermissionsService,
                { provide: AccountService, useValue: accountServiceMock }
            ]
        }).compileComponents();

        service = TestBed.inject(SelfServicePermissionsService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('mostPermissiveRoleAvailable should be location reporting', () => {
        accountServiceMock.hasRole.mockImplementation((role: string) => role === USER_ROLE_TYPES.LM_REPORTING);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toEqual(SELF_SERVICE_REPORTING_ROLE_OPTION);
    });

    it('mostPermissiveRoleAvailable should be undefined when no role exists', () => {
        accountServiceMock.hasRole.mockReturnValue(false);

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole).toBeUndefined();
    });
});