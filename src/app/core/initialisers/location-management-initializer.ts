import { concatMap, lastValueFrom } from "rxjs";
import { Account } from 'app/shared/models/account.model';
import { AccountService } from 'app/core/services/account.service';
import { inject } from "@angular/core";
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';

export function getAccountDetails() {
    const lockService = inject(LockService);
    const accountService = inject(AccountService);
    const lockUtilsService = inject(LockUtilsService);

    return async () => {
        await lastValueFrom(accountService.getUserToken().pipe(concatMap(resp => {
            accountService.setToken(resp.id_token);
            return accountService.identity();
        }))).then(async (acc: Account) => {
            sessionStorage.setItem('account', JSON.stringify(acc));
            lockUtilsService.clearRefreshFlag();
            // Skip deactivateAllLocks if it's a page refresh
            if (lockUtilsService.isPageRefreshInProgress()) {
                return;
            }
            if (lockUtilsService.hasActiveLockOwnedByOtherTab()) {
                return;
            }
            if (!lockUtilsService.hasActiveLock()) {
                await lastValueFrom(lockService.deactivateAllLocks());
            }
        });

    };
}
