import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from './location-layout-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { AccountService } from 'app/core/services/account.service';

describe('LocationLayoutPermissionsService', () => {
    let service: LocationLayoutPermissionsService;
    let mockAccountService: Partial<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            hasRole: jest.fn().mockReturnValue(false)
        };

        TestBed.configureTestingModule({
            providers: [
                LocationLayoutPermissionsService,
                { provide: AccountService, useValue: mockAccountService }
            ]
        });

        service = TestBed.inject(LocationLayoutPermissionsService);
    });

    it('should return manager role if user is manager', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER;
        });

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER,
            label: 'Location Media Manager'
        });
    });

    it('should return contributor role if user is contributor but not manager', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR;
        });

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR,
            label: 'Location Media Contributor'
        });
    });

    it('should return guest role if user is only guest', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_MEDIA_GUEST;
        });

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST,
            label: 'Location Media Guest'
        });
    });

    it('should return manager role when user has manager and contributor roles', () => {
        (mockAccountService.hasRole as jest.Mock).mockImplementation((authority: string) => {
            return authority === USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER || authority === USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR;
        });

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER,
            label: 'Location Media Manager'
        });
    });

    it('should return undefined if user has no location layout roles', () => {
        (mockAccountService.hasRole as jest.Mock).mockReturnValue(false);

        expect(service.getMostPermissiveRoleAvailable()).toBeUndefined();
    });
});
