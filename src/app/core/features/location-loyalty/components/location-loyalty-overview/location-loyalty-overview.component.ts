import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { LocationLoyaltyDataService } from '../../services/location-loyalty-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { NgClass } from '@angular/common';
import { LoyaltyOverviewTableComponent } from './loyalty-overview-table/loyalty-overview-table.component';
import { LocationLoyaltyPanelComponent } from '../location-loyalty-panel/location-loyalty-panel.component';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';

@Component({
    selector: 'app-location-loyalty-overview',
    templateUrl: './location-loyalty-overview.component.html',
    styleUrls: ['./../../location-loyalty.scss'],
    standalone: true,
    imports: [NgClass, LoyaltyOverviewTableComponent, LocationLoyaltyPanelComponent]
})
export class LocationLoyaltyOverviewComponent implements OnInit {
  LOCATION_LOYALTY = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY;
  private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);

  private readonly destroyRef = inject(DestroyRef);
  
  rightPanelSelection: ILoyaltyRightPanelSelection;

  ngOnInit(): void {
    this.listenToOpenRightPanelChanges();
  }

  private listenToOpenRightPanelChanges(): void {
    this.locationLoyaltyDataService
        .getRightPanelSelection()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
      this.rightPanelSelection = resp;
    });
  }
}
