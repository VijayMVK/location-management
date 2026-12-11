import { Injectable, inject } from '@angular/core';
import { UrlTree } from '@angular/router';
import { AccountService } from 'app/core/services/account.service';
import { LOYALTY_ROLES } from 'app/shared/constants/user-types.constants';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LocationLoyaltyGuard {
    private readonly accountService = inject(AccountService);

    canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
        return this.accountService.identity().then(() => {
            return this.accountService.hasAnyAuthority(LOYALTY_ROLES);
        });
    }
}