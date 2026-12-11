import { TestBed } from '@angular/core/testing';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';

describe('OrganicGrowthPermissionsService', () => {
    let service: OrganicGrowthPermissionsService;
    let accountServiceMock: { hasAuthority: jest.Mock };

    beforeEach(() => {
        accountServiceMock = {
            hasAuthority: jest.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                OrganicGrowthPermissionsService,
                { provide: AccountService, useValue: accountServiceMock }
            ]
        });

        service = TestBed.inject(OrganicGrowthPermissionsService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return contributor as most permissive role when supervisor, contributor and guest exist', () => {
        accountServiceMock.hasAuthority.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR ||
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR ||
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
        );

        const userOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toEqual({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR,
            label: 'Organic Growth Supervisor'
        });
    });

    it('should return contributor as most permissive role when contributor and guest exist', () => {
        accountServiceMock.hasAuthority.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR || role === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
        );

        const userOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toEqual({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR,
            label: 'Organic Growth Contributor'
        });
    });

    it('should return guest as most permissive role when contributor does not exist', () => {
        accountServiceMock.hasAuthority.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
        );

        const userOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toEqual({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST,
            label: 'Organic Growth Guest'
        });
    });

    it('should return null when no organic growth role exists', () => {
        accountServiceMock.hasAuthority.mockReturnValue(false);

        const userOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toBeNull();
    });

    it('should return true when mostPermissiveRoleIs matches the resolved role', () => {
        accountServiceMock.hasAuthority.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        );

        const result = service.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR);

        expect(result).toBe(true);
    });

    it('should return false when mostPermissiveRoleIs does not match the resolved role', () => {
        accountServiceMock.hasAuthority.mockImplementation((role: string) =>
            role === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST
        );

        const result = service.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR);

        expect(result).toBe(false);
    });

});
