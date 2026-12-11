import { Injectable, isDevMode, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { StateStorageService } from './state-storage.service';
import { AccountService } from './account.service';
import { environment } from 'src/environments/environment';
import { BRANCH_BACKOFFICE_ROLES, USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

@Injectable({ providedIn: 'root' })
export class UserRouteAccessService  {
    private readonly router = inject(Router);
    private readonly accountService = inject(AccountService);
    private readonly stateStorageService = inject(StateStorageService);


    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Promise<boolean> {
        const authorities = route.data['authorities'];
        const shouldHaveEveryAuthority = route.data['shouldHaveEveryAuthority'];
        // We need to call the checkLogin / and so the accountService.identity() function, to ensure,
        // that the client has a principal too, if they already logged in by the server.
        // This could happen on a page refresh.
        return this.checkLogin(authorities, shouldHaveEveryAuthority, state.url);
    }

    checkLogin(authorities: string[], shouldHaveEveryAuthority: boolean, url: string): Promise<boolean> {
        return this.accountService.identity().then(account => {
            if (!account) {
                this.stateStorageService.storeUrl(url);
                location.href = environment.MDLoginURL;
                return false;
            }
            if (!authorities || authorities.length === 0) {
                return true;
            }

            const hasAuthority = shouldHaveEveryAuthority
                ? this.accountService.hasEveryAuthority(authorities)
                : this.accountService.hasAnyAuthority(authorities);

            if (url.includes('configuration') && (url.includes('edit') || url.includes('new'))) {
                if (url.includes('branch') || url.includes('back-office')) {
                    return this.isConfigurationAndHasExtraBranchBackOfficeRole(hasAuthority);
                }
                return this.isConfigurationAndHasExtraBranchBackOfficeRole(hasAuthority)
                    || this.accountService.hasAuthority(USER_ROLE_TYPES.LM_CONFIGURATION);
            }
            if (hasAuthority) {
                return true;
            }
            if (isDevMode()) {
                console.error(`User has not ${shouldHaveEveryAuthority ? 'all the' : 'any of'} required authorities: `, authorities);
            }
            if (!hasAuthority && [url, '', '/'].includes(this.router?.url)) {
                this.router.navigate(['home']);
            }
            return false;

        });
    }

    private isConfigurationAndHasExtraBranchBackOfficeRole(hasAuthority: boolean): boolean {
        return hasAuthority && this.accountService.hasAnyAuthority(BRANCH_BACKOFFICE_ROLES);
    }
}
