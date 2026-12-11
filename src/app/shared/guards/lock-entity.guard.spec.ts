import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';

import { lockEntityGuard } from './lock-entity.guard';
import { LockService } from '../services/lock.service';
import { LockUtilsService } from '../services/lock-utils.service';
import { of, throwError, Observable, firstValueFrom } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';

describe('lockEntityGuard', () => {
  let lockService: LockService;
  let lockUtilsService: LockUtilsService;
  let fakeRoute: ActivatedRouteSnapshot;
  let fakeState: RouterStateSnapshot;
  let router: Router;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => lockEntityGuard(...guardParameters));

  beforeEach(() => {
    fakeRoute = {
      params: { id: 1 },
      data: { resourceType: 'COMPANY' }
    } as unknown as ActivatedRouteSnapshot;
    fakeState = {} as RouterStateSnapshot;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MatDialog,
        {
          provide: Router,
          useValue: {
            navigateByUrl: jest.fn()
          }
        }
      ]
    });
    lockService = TestBed.inject(LockService);
    lockUtilsService = TestBed.inject(LockUtilsService);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should return when lock returns 200', async () => {
    jest.spyOn(lockService, 'activateLock').mockReturnValue(of(2));
    const clearRefreshFlagSpy = jest.spyOn(lockUtilsService, 'clearRefreshFlag');

    const result = executeGuard(fakeRoute, fakeState) as Observable<boolean>;

    expect(result).toBeDefined();
    await firstValueFrom(result);
    expect(clearRefreshFlagSpy).toHaveBeenCalled();
  });

  it('should return when lock returns 400', async () => {
    jest.spyOn(lockService, 'activateLock').mockReturnValue(throwError(() => new Error('Error')));
    const clearRefreshFlagSpy = jest.spyOn(lockUtilsService, 'clearRefreshFlag');
    const displayLockMessageSpy = jest.spyOn(lockUtilsService, 'displayLockMessage');
    const navigateSpy = jest.spyOn(router, 'navigateByUrl');

    const mockHash = '#/companies/edit/1';
    const mockUrl = '/companies/edit/1';
    Object.defineProperty(globalThis, 'location', {
      value: {
        hash: mockHash
      },
      writable: true,
      configurable: true
    });
    fakeState.url = mockUrl;

    const result = executeGuard(fakeRoute, fakeState) as Observable<boolean>;

    expect(result).toBeDefined();
    const value = await firstValueFrom(result);
    expect(value).toBe(false);
    expect(clearRefreshFlagSpy).not.toHaveBeenCalled();
    expect(displayLockMessageSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/companies/view/1');
  });

  it('should clear refresh flag after successful lock activation', async () => {
    jest.spyOn(lockService, 'activateLock').mockReturnValue(of(2));
    const clearRefreshFlagSpy = jest.spyOn(lockUtilsService, 'clearRefreshFlag');

    const result = executeGuard(fakeRoute, fakeState) as Observable<boolean>;

    const value = await firstValueFrom(result);
    expect(value).toBe(true);
    expect(clearRefreshFlagSpy).toHaveBeenCalled();
  });
});
