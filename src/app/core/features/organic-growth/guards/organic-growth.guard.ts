import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { AccountService } from 'app/core/services/account.service';

export const organicGrowthGuard: CanActivateFn = (route, state) => {
    const accountService = inject(AccountService);
    const organicGrowthPermissionsService = inject(OrganicGrowthPermissionsService);
    const router = inject(Router);

    return accountService.identity().then(() => {
        const hasAuthority = !!organicGrowthPermissionsService.getMostPermissiveRoleAvailable();
        if (!hasAuthority && [state?.url, '', '/'].includes(router?.url)) {
            router.navigate(['home']);
        }
        return hasAuthority;
    });
};
