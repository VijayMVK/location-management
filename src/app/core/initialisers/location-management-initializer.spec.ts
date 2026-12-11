import { APP_INITIALIZER } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { LockService } from "app/shared/services/lock.service";
import { LockUtilsService } from "app/shared/services/lock-utils.service";
import { getAccountDetails } from "./location-management-initializer";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from "rxjs";
import { provideHttpClient } from "@angular/common/http";
import { MatDialog } from "@angular/material/dialog";
import { AccountService } from 'app/core/services/account.service';

describe('getAccountDetails', () => {
    let accountService: AccountService;
    let lockService: LockService;
    let lockUtilsService: LockUtilsService;

    beforeEach(() => {
        sessionStorage.clear();
        TestBed.configureTestingModule({

            providers: [
                AccountService,
                LockService,
                LockUtilsService,
                MatDialog,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: APP_INITIALIZER, useFactory: getAccountDetails, deps: [AccountService], multi: true }
            ]
        }).compileComponents();

        accountService = TestBed.inject(AccountService);
        lockService = TestBed.inject(LockService);
        lockUtilsService = TestBed.inject(LockUtilsService);
        jest.spyOn(accountService, 'identity').mockReturnValue(Promise.resolve({}));
    });

    it('should call getUserToken on getAccountDetails factory', async () => {
        TestBed.runInInjectionContext(async () => {
            const sessionStorageSpy: jest.SpyInstance = jest.spyOn(sessionStorage, 'setItem');
            jest.spyOn(accountService, 'getUserToken').mockReturnValue(of({ id_token: 'token' }));
            const accountDetailsFunction = getAccountDetails();
            await accountDetailsFunction.call(accountService);

            expect(sessionStorageSpy).toHaveBeenCalled();
        });
    });

    it('should call deactivateAllLocks on normal app initialization', async () => {
        TestBed.runInInjectionContext(async () => {
            jest.spyOn(accountService, 'getUserToken').mockReturnValue(of({ id_token: 'token' }));
            const deactivateAllLocksSpy = jest.spyOn(lockService, 'deactivateAllLocks').mockReturnValue(of(void 0));
            jest.spyOn(lockUtilsService, 'isPageRefreshInProgress').mockReturnValue(false);
            jest.spyOn(lockUtilsService, 'hasActiveLockOwnedByOtherTab').mockReturnValue(false);
            jest.spyOn(lockUtilsService, 'hasActiveLock').mockReturnValue(false);

            const accountDetailsFunction = getAccountDetails();
            await accountDetailsFunction();

            expect(deactivateAllLocksSpy).toHaveBeenCalled();
        });
    });

    it('should skip deactivateAllLocks when page refresh is in progress', async () => {
        TestBed.runInInjectionContext(async () => {
            jest.spyOn(accountService, 'getUserToken').mockReturnValue(of({ id_token: 'token' }));
            const clearRefreshFlagSpy = jest.spyOn(lockUtilsService, 'clearRefreshFlag');
            jest.spyOn(lockUtilsService, 'isPageRefreshInProgress').mockReturnValue(true);
            jest.spyOn(lockUtilsService, 'hasActiveLockOwnedByOtherTab').mockReturnValue(false);
            jest.spyOn(lockUtilsService, 'hasActiveLock').mockReturnValue(false);

            const accountDetailsFunction = getAccountDetails();
            await accountDetailsFunction();

            expect(clearRefreshFlagSpy).toHaveBeenCalled();
        });
    });

    it('should skip deactivateAllLocks when active edit lock marker exists', async () => {
        TestBed.runInInjectionContext(async () => {
            jest.spyOn(accountService, 'getUserToken').mockReturnValue(of({ id_token: 'token' }));
            jest.spyOn(lockUtilsService, 'isPageRefreshInProgress').mockReturnValue(false);
            jest.spyOn(lockUtilsService, 'hasActiveLockOwnedByOtherTab').mockReturnValue(true);
            jest.spyOn(lockUtilsService, 'hasActiveLock').mockReturnValue(true);
            const deactivateAllLocksSpy = jest.spyOn(lockService, 'deactivateAllLocks').mockReturnValue(of(void 0));
            const accountDetailsFunction = getAccountDetails();
            await accountDetailsFunction();

            expect(deactivateAllLocksSpy).not.toHaveBeenCalled();
        });
    });
});
