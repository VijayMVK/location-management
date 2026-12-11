import { TestBed } from '@angular/core/testing';
import { LocationLoyaltyPermissionsService } from './location-loyalty-permissions.service';
import { AccountService } from 'app/core/services/account.service';
import { LOCATION_LOYALTY_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';

describe('LocationLoyaltyPermissionsService', () => {
    let service: LocationLoyaltyPermissionsService;
    let accountService: jest.Mocked<Pick<AccountService, 'hasAuthority'>>;

    beforeEach(() => {
        const accountServiceMock = {
            hasAuthority: jest.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                LocationLoyaltyPermissionsService,
                { provide: AccountService, useValue: accountServiceMock }
            ]
        });

        service = TestBed.inject(LocationLoyaltyPermissionsService);
        accountService = TestBed.inject(AccountService) as unknown as jest.Mocked<Pick<AccountService, 'hasAuthority'>>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getMostPermissiveRoleAvailable', () => {
        it('should return the most permissive available role', () => {
            accountService.hasAuthority.mockReturnValue(true);

            const role = service.getMostPermissiveRoleAvailable();

            expect(role).toEqual(LOCATION_LOYALTY_PERMISSION_PRIORITY[0]);
            expect(accountService.hasAuthority).toHaveBeenCalledWith(LOCATION_LOYALTY_PERMISSION_PRIORITY[0].value);
        });

        it('should return undefined if no permission is available', () => {
            accountService.hasAuthority.mockReturnValue(false);

            const role = service.getMostPermissiveRoleAvailable();

            expect(role).toBeUndefined();
            expect(accountService.hasAuthority).toHaveBeenCalledTimes(LOCATION_LOYALTY_PERMISSION_PRIORITY.length);
        });
    });
});
