import { Component, Input, OnInit, inject } from '@angular/core';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { LOCATION_MANAGEMENT_ROLES } from 'app/shared/constants/user-types.constants';
import { Router } from '@angular/router';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-location-loyalty-panel-header',
    templateUrl: './location-loyalty-panel-header.component.html',
    styleUrls: ['./../../../location-loyalty.scss'],
    standalone: true,
    imports: [MatTooltip, MatIcon, MatButton, FaIconComponent]
})
export class LocationLoyaltyPanelHeaderComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly accountService = inject(AccountService);
  private readonly stateStorageService = inject(StateStorageService);
  private readonly locationLoyaltyLockService = inject(LocationLoyaltyLockService);

  @Input() rightPanelData: ILoyaltyRightPanelResponse;
  @Input() isView: boolean;
  hasLocationAccess: boolean;

  ngOnInit(): void {
    this.hasLocationAccess = this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES);
  }

  openInEditMode() {
    const rightPanelSelection: ILoyaltyRightPanelSelection = { id: this.rightPanelData?.location?.locationId, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT };
    this.locationLoyaltyLockService.lockRightPanel(rightPanelSelection);
  }

  navigateToLocation() {
    this.stateStorageService.storePreviousState(this.router.url, this.rightPanelData?.location?.locationId);
    this.router.navigate([`/locations/view/${this.rightPanelData?.location?.locationId}`]);
  }

}
