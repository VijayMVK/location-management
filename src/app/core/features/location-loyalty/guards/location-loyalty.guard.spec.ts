import { LocationLoyaltyGuard } from './location-loyalty.guard';
import { AccountService } from 'app/core/services/account.service';
import { LOYALTY_ROLES } from 'app/shared/constants/user-types.constants';
import { TestBed } from '@angular/core/testing';

describe('LocationLoyaltyGuard', () => {
    let guard: LocationLoyaltyGuard;
    let mockAccountService: jest.Mocked<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn(),
            hasAnyAuthority: jest.fn(),
        } as unknown as jest.Mocked<AccountService>;

        TestBed.configureTestingModule({
            providers: [
                LocationLoyaltyGuard,
                {provide: AccountService, useValue: mockAccountService}
            ]
        }).compileComponents();

        guard = TestBed.inject(LocationLoyaltyGuard);
    });

    it('should return true if the user has the required authority', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority.mockReturnValue(true);
        const result = await guard.canActivate();
        expect(result).toBe(true);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(LOYALTY_ROLES);
    });

    it('should return false if the user does not have the required authority', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority.mockReturnValue(false);
        const result = await guard.canActivate();
        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(LOYALTY_ROLES);
    });
});
