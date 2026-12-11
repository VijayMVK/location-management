import { TestBed } from '@angular/core/testing';
import { runInInjectionContext } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { organicGrowthGuard } from './organic-growth.guard';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { AccountService } from 'app/core/services/account.service';

describe('organicGrowthGuard', () => {
    let mockAccountService: jest.Mocked<AccountService>;
    let mockOrganicGrowthPermissionsService: { getMostPermissiveRoleAvailable: jest.Mock };
    let mockActivatedRouteSnapshot: ActivatedRouteSnapshot;
    let mockRouterStateSnapshot: RouterStateSnapshot;
    let mockRouter: { navigate: jest.Mock; url: string };
    let injector: any;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn(),
            hasAnyAuthority: jest.fn()
        } as any;
        mockOrganicGrowthPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        };

        mockActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;
        mockRouterStateSnapshot = {} as RouterStateSnapshot;
        mockRouter = {
            navigate: jest.fn(),
            url: '/'
        };

        TestBed.configureTestingModule({
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: AccountService, useValue: mockAccountService },
                { provide: OrganicGrowthPermissionsService, useValue: mockOrganicGrowthPermissionsService }
            ]
        });

        injector = TestBed.inject(TestBed);
    });

    it('should allow access when user has organic growth role', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: 'role', label: 'Role' });

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(true);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should deny access when user lacks organic growth role', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue(undefined);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should handle identity() promise rejection', async () => {
        mockAccountService.identity.mockRejectedValue(new Error('Identity error'));

        await expect(runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        )).rejects.toThrow('Identity error');

        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable).not.toHaveBeenCalled();
    });

    it('should call identity() before checking authorities', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: 'role', label: 'Role' });

        await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        const identityCallIndex = mockAccountService.identity.mock.invocationCallOrder[0];
        const organicGrowthCallIndex = mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable.mock.invocationCallOrder[0];
        expect(identityCallIndex).toBeLessThan(organicGrowthCallIndex);
    });

    it('should redirect to home when user lacks authority and tries to access restricted page directly', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockOrganicGrowthPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue(undefined);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );
        expect(result).toBe(false);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['home']);
    });
});
