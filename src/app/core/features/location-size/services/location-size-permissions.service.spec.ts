import { TestBed } from '@angular/core/testing';
import { LocationSizePermissionsService } from 'app/core/features/location-size';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationSizePermissionsService', () => {
    let service: LocationSizePermissionsService;
    let mockAccountService: Partial<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            hasRole: jest.fn().mockReturnValue(false)
        };

        TestBed.configureTestingModule({
            providers: [
                LocationSizePermissionsService,
                { provide: AccountService, useValue: mockAccountService }
            ]
        });

        service = TestBed.inject(LocationSizePermissionsService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return true for isLocationSizeManager if role is present', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_SIZE_MANAGER;
        });
        expect(LocationSizePermissionsService.isLocationSizeManager(mockAccountService as AccountService)).toBe(true);
    });

    it('should return false for isLocationSizeManager if role is not present', () => {
        (mockAccountService.hasRole as jest.Mock).mockReturnValue(false);
        expect(LocationSizePermissionsService.isLocationSizeManager(mockAccountService as AccountService)).toBe(false);
    });

    it('should return correct UserOptions for getMostPermissiveRoleAvailable', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_SIZE_MANAGER;
        });
        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
            label: 'Location Size Manager'
        });
    });

    it('should return undefined for getMostPermissiveRoleAvailable when role is not present', () => {
        (mockAccountService.hasRole as jest.Mock).mockReturnValue(false);
        expect(service.getMostPermissiveRoleAvailable()).toBeNull();
    });
});
