import { TestBed } from '@angular/core/testing';
import {ConfigurationPermissionsService} from './configuration-permissions.service';
import {USER_ROLE_TYPES} from 'app/shared/constants/user-types.constants';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AccountService } from 'app/core/services/account.service';
import { of } from 'rxjs';
import { Account } from 'app/shared/models/account.model';

describe('ConfigurationPermissionsService', () => {
    let service: ConfigurationPermissionsService;
    let accountService: AccountService;

    const SUPERVISOR_ACCOUNT: Account = {
        authorities: [USER_ROLE_TYPES.LOCATION_SUPERVISOR]
    };

    const UNAUTHORIZED_ACCOUNT: Account = {
        authorities: []
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting(), AccountService]
        }).compileComponents();

        service = TestBed.inject(ConfigurationPermissionsService);
        accountService = TestBed.inject(AccountService);
    });

    it('should return Location Supervisor role when user has LOCATION_SUPERVISOR authority', async () => {
        const httpResponse: HttpResponse<Account> = new HttpResponse({body: SUPERVISOR_ACCOUNT});
        jest.spyOn(accountService, 'fetch').mockReturnValue(of(httpResponse));

        await accountService.identity();
        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
    });

    it('should return undefined if no roles are present', async () => {
        const httpResponse: HttpResponse<Account> = new HttpResponse({body: UNAUTHORIZED_ACCOUNT});
        jest.spyOn(accountService, 'fetch').mockReturnValue(of(httpResponse));

        await accountService.identity();
        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toBeUndefined();

    });

    it('should return true if most permissive role is in the list to be hidden', async () => {
        const httpResponse: HttpResponse<Account> = new HttpResponse({body: SUPERVISOR_ACCOUNT});
        jest.spyOn(accountService, 'fetch').mockReturnValue(of(httpResponse));

        await accountService.identity();
        const result = service.isHiddenForMostPermissiveRole([USER_ROLE_TYPES.LOCATION_SUPERVISOR]);

        expect(result).toBe(true);
    });

    it('should return false if most permissive role is not the list to be hidden', async () => {
        const httpResponse: HttpResponse<Account> = new HttpResponse({body: SUPERVISOR_ACCOUNT});
        jest.spyOn(accountService, 'fetch').mockReturnValue(of(httpResponse));

        await accountService.identity();
        const result = service.isHiddenForMostPermissiveRole([USER_ROLE_TYPES.LOCATION_CONTRIBUTOR]);

        expect(result).toBe(false);
    });
});
