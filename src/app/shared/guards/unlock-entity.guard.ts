import { ActivatedRouteSnapshot, CanDeactivateFn, RouterStateSnapshot } from '@angular/router';
import { DestroyRef, inject } from '@angular/core';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { Observable, map, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { DiscardChangesDialogComponent } from '../components/discard-changes-dialog/discard-changes-dialog.component';
import { blurActiveElement } from 'app/shared/utils/focus.util';

export const unlockEntityGuard: CanDeactivateFn<unknown> = (component: {leavePageAutomatically: boolean}, currentRoute: ActivatedRouteSnapshot, currentState: RouterStateSnapshot, nextState: RouterStateSnapshot) => {
  const lockService = inject(LockService);
  const destroyRef = inject(DestroyRef);
  const dialog = inject(MatDialog);
  const lockUtilsService = inject(LockUtilsService);

  // Skip unlock API call if it's a page refresh
  if (lockUtilsService.isPageRefresh(nextState)) {
    return of(true);
  }

  // Clear any stale refresh flag on normal navigation
  lockUtilsService.clearRefreshFlag();

  const resourceType = currentRoute.data?.resourceType;
  const resourceId: number = currentRoute.params?.id;
  if (!lockUtilsService.isCurrentTabLockOwner(resourceId, resourceType)) {
    // Navigation triggered from a different tab should not unlock the resource
    return of(true);
  }

  if (component.leavePageAutomatically) {
    const wasLastTab = lockUtilsService.clearLockOwner(resourceId, resourceType);
    if (wasLastTab) {
      const params: IDeactivateLockParams = { resourceType };
      return lockService.deactivateLock(params).pipe(map(() => true), takeUntilDestroyed(destroyRef));
    }
    return of(true);
  }

  blurActiveElement();
  const openDialog: Observable<boolean> = dialog
    .open(DiscardChangesDialogComponent, {
      width: '500px',
      autoFocus: false,
      restoreFocus: false
    })
    .afterClosed();

  return openDialog.pipe(
    switchMap(leavesPage => {
      if (leavesPage) {
        const wasLastTab = lockUtilsService.clearLockOwner(resourceId, resourceType);
        if (wasLastTab) {
          const params: IDeactivateLockParams = { resourceType };
          return lockService.deactivateLock(params).pipe(
            map(() => true),
            takeUntilDestroyed(destroyRef));
        } else {
          return of(true);
        }
      } else {
        return of(false);
      }
    })
  );
};
