import { DestroyRef, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { LockUtilsService } from '../services/lock-utils.service';
import { LockService } from 'app/shared/services/lock.service';
import { IActivateLockParams } from 'app/shared/models/activate-lock-params.model';

export const lockEntityGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const lockService = inject(LockService);
  const destroyRef = inject(DestroyRef);
  const lockUtilsService = inject(LockUtilsService);
  const router = inject(Router);

  const resourceId: number = route.params?.id;
  const resourceType = route.data?.resourceType;
  const params: IActivateLockParams = { resourceId, resourceType };

  return lockService.activateLock(params).pipe(
    map(() => {
      // Clear refresh flag after successful lock activation
      // This handles the case where user refreshed the page and lock is re-activated
      lockUtilsService.clearRefreshFlag();
      lockUtilsService.registerLockOwner(resourceId, resourceType);
      return true;
    }),
    catchError((error) => {
      lockUtilsService.displayLockMessage(error?.error?.message);
      navigateToViewPage(router, route, state);
      return of(false);
    }),
    takeUntilDestroyed(destroyRef))
};

function navigateToViewPage(router: Router, route: ActivatedRouteSnapshot, state: RouterStateSnapshot): void {
  const currentUrl = globalThis?.location?.hash?.replace('#', '');
  if (currentUrl === state?.url && currentUrl?.includes('/edit/')) {
    const viewUrl = currentUrl?.replace('/edit/', '/view/');
    router.navigateByUrl(viewUrl);
  }
}