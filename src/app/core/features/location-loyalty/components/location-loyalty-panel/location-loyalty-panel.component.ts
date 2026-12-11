import { Component, DestroyRef, inject, Input, OnDestroy } from '@angular/core';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationLoyaltyPanelService } from './../../services/location-loyalty-panel.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { LocationLoyaltyPanelHeaderComponent } from './location-loyalty-panel-header/location-loyalty-panel-header.component';
import { LocationLoyaltyPanelEditModeComponent } from './location-loyalty-panel-edit-mode/location-loyalty-panel-edit-mode.component';
import { LocationLoyaltyPanelViewModeComponent } from './location-loyalty-panel-view-mode/location-loyalty-panel-view-mode.component';
import { LocationLoyaltyPanelFooterComponent } from './location-loyalty-panel-footer/location-loyalty-panel-footer.component';

@Component({
    selector: 'app-location-loyalty-panel',
    templateUrl: './location-loyalty-panel.component.html',
    styleUrls: ['../../location-loyalty.scss'],
    standalone: true,
    imports: [LocationLoyaltyPanelHeaderComponent, LocationLoyaltyPanelEditModeComponent, LocationLoyaltyPanelViewModeComponent, LocationLoyaltyPanelFooterComponent]
})
export class LocationLoyaltyPanelComponent implements OnDestroy {
  private readonly locationLoyaltyPanelService = inject(LocationLoyaltyPanelService);
  private readonly lockService = inject(LockService);
  private readonly lockUtilsService = inject(LockUtilsService);

  private readonly destroyRef = inject(DestroyRef);

  selection: ILoyaltyRightPanelSelection;
  isEditMode: boolean;
  rightPanelInfo: ILoyaltyRightPanelResponse;
  private destroyed = false;

  @Input() set rightPanelSelection(newValue: ILoyaltyRightPanelSelection) {
    this.clearPreviousLock(newValue);
    this.selection = newValue;
    this.isEditMode = this.selection?.openingMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    if(this.isEditMode) {
      this.lockUtilsService.listenToLockExtension(this.selection.id, RESOURCE_TYPE.LOYALTY);
    }
    this.getRightPanelInfo();
  }

  private clearPreviousLock(newValue: ILoyaltyRightPanelSelection): void {
    if (this.destroyed) {
      return;
    }
    if (newValue.openingMode === RIGHT_PANEL_OPENING_MODS.VIEW) {
      const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.LOYALTY };
      this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }
  }

  private getRightPanelInfo(): void {
    this.locationLoyaltyPanelService
      .getRightPanelInfo(this.selection?.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.rightPanelInfo = resp;
        this.sortDaysByWeekOrder();
      });
  }

  private sortDaysByWeekOrder(): void {
    if (!this?.rightPanelInfo?.location?.openingHours?.length) {
      this.rightPanelInfo.location.openingHours = WORKING_DAYS_DEFAULT_VALUES;
    }
    this.rightPanelInfo.location.openingHours.sort((a, b) => {
      const dayA = WORKING_DAYS_DEFAULT_VALUES.find(d => d.workingDay === a.workingDay);
      const dayB = WORKING_DAYS_DEFAULT_VALUES.find(d => d.workingDay === b.workingDay);
      return dayA.id - dayB.id;
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.LOYALTY };
    this.lockService.deactivateLock(params).subscribe();
  }
}
