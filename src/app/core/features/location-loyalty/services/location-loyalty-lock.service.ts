import { DestroyRef, Injectable, inject } from '@angular/core';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { LockService } from 'app/shared/services/lock.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationLoyaltyDataService } from './location-loyalty-data.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { HttpErrorResponse } from '@angular/common/http';


@Injectable()
export class LocationLoyaltyLockService {
  private readonly lockService = inject(LockService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly lockUtilsService = inject(LockUtilsService);
  private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);


  lockRightPanel(rightPanelSelection: ILoyaltyRightPanelSelection): void {
    switch (rightPanelSelection.openingMode) {
      case RIGHT_PANEL_OPENING_MODS.EDIT:
        this.activateLock(rightPanelSelection);
        return;
      case RIGHT_PANEL_OPENING_MODS.VIEW:
        this.locationLoyaltyDataService.setRightPanelSelection(rightPanelSelection);
        return;
    }
  }

  private activateLock(rightPanelSelection: ILoyaltyRightPanelSelection) {
    const params: IActivateLockParams = { resourceId: rightPanelSelection.id, resourceType: RESOURCE_TYPE.LOYALTY };

    this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.locationLoyaltyDataService.setRightPanelSelection(rightPanelSelection);
      },
      error: (err: HttpErrorResponse) => {
        if (err?.status === 400) {
          const errorMessage = err?.error?.message;
          this.lockUtilsService.displayLockMessage(errorMessage);
        }
      }
    });
  }

  unlockRightPanel(): void {
    const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.LOYALTY };
    this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.locationLoyaltyDataService.setRightPanelSelection(null);
    });
  }
}
