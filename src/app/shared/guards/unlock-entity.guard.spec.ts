import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { unlockEntityGuard } from './unlock-entity.guard';
import { LockService } from '../services/lock.service';
import { LockUtilsService } from '../services/lock-utils.service';
import { firstValueFrom, Observable, of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import * as focusUtil from 'app/shared/utils/focus.util';

describe('unlockEntityGuard', () => {
  let fakeComponent: { leavePageAutomatically: boolean };
  let fakeRoute: ActivatedRouteSnapshot;
  let fakeState: RouterStateSnapshot;
  let fakeNextState: RouterStateSnapshot;
  let lockService: LockService;
  let lockUtilsService: LockUtilsService;
  let dialog: MatDialog;

  beforeEach(() => {
    fakeRoute = {
      data: { resourceType: 'COMPANY' },
      params: { id: 123 }
    } as unknown as ActivatedRouteSnapshot;
    fakeState = {} as RouterStateSnapshot;
    fakeNextState = {} as RouterStateSnapshot;
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MatDialog
      ]
    });
    lockService = TestBed.inject(LockService);
    lockUtilsService = TestBed.inject(LockUtilsService);
    dialog = TestBed.inject(MatDialog);
    jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
    jest.spyOn(lockUtilsService, 'isCurrentTabLockOwner').mockReturnValue(true);
  });

  it('should clear lock and call deactivateLock when leaving automatically as last tab', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: true };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      jest.spyOn(lockUtilsService, 'clearLockOwner').mockReturnValue(true);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(lockUtilsService.clearLockOwner).toHaveBeenCalledWith(123, 'COMPANY');
      expect(deactivateLockSpy).toHaveBeenCalled();
    });
  });

  it('should clear lock without calling deactivateLock when leaving automatically but other tabs remain', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: true };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      jest.spyOn(lockUtilsService, 'clearLockOwner').mockReturnValue(false);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(lockUtilsService.clearLockOwner).toHaveBeenCalledWith(123, 'COMPANY');
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });

  it('should return from opening the dialog ', () => {
    TestBed.runInInjectionContext(() => {
      fakeComponent = { leavePageAutomatically: false };

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState);

      expect(result).toBeDefined();
      expect(focusUtil.blurActiveElement).toHaveBeenCalled();
    });
  });

  it('should skip unlock API call when nextState is null (page refresh)', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock');
      const isPageRefreshSpy = jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(true);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, null) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(isPageRefreshSpy).toHaveBeenCalledWith(null);
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });

  it('should skip unlock API call when nextState is undefined (page refresh)', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock');
      const isPageRefreshSpy = jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(true);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, undefined) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(isPageRefreshSpy).toHaveBeenCalledWith(undefined);
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });

  it('should skip unlock API call when sessionStorage flag is set (page refresh)', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      sessionStorage.setItem('isPageRefreshing', 'true');
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock');
      const isPageRefreshSpy = jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(true);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(isPageRefreshSpy).toHaveBeenCalledWith(fakeNextState);
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });

  it('should clear refresh flag on normal navigation', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      sessionStorage.setItem('isPageRefreshing', 'true');
      const clearRefreshFlagSpy = jest.spyOn(lockUtilsService, 'clearRefreshFlag');
      jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(false);
      jest.spyOn(dialog, 'open').mockReturnValue({
        afterClosed: () => of(false)
      } as any);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      await firstValueFrom(result);
      expect(clearRefreshFlagSpy).toHaveBeenCalled();
    });
  });

  it('should proceed with unlock API call on normal navigation when user confirms and it is the last tab', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(false);
      jest.spyOn(lockUtilsService, 'clearLockOwner').mockReturnValue(true);
      jest.spyOn(dialog, 'open').mockReturnValue({
        afterClosed: () => of(true)
      } as any);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(lockUtilsService.clearLockOwner).toHaveBeenCalledWith(123, 'COMPANY');
      expect(deactivateLockSpy).toHaveBeenCalled();
    });
  });

  it('should not call deactivateLock when other tabs still have the lock', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(false);
      jest.spyOn(lockUtilsService, 'clearLockOwner').mockReturnValue(false); // Not last tab
      jest.spyOn(dialog, 'open').mockReturnValue({
        afterClosed: () => of(true)
      } as any);

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;

      const value = await firstValueFrom(result);
      expect(value).toBe(true);
      expect(lockUtilsService.clearLockOwner).toHaveBeenCalledWith(123, 'COMPANY');
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });

  it('should skip unlock when current tab is not the lock owner', async () => {
    await TestBed.runInInjectionContext(async () => {
      fakeComponent = { leavePageAutomatically: false };
      jest.spyOn(lockUtilsService, 'isPageRefresh').mockReturnValue(false);
      jest.spyOn(lockUtilsService, 'isCurrentTabLockOwner').mockReturnValue(false);
      const deactivateLockSpy = jest.spyOn(lockService, 'deactivateLock');

      const result = unlockEntityGuard(fakeComponent, fakeRoute, fakeState, fakeNextState) as Observable<boolean>;
      const value = await firstValueFrom(result);

      expect(value).toBe(true);
      expect(deactivateLockSpy).not.toHaveBeenCalled();
    });
  });
});
