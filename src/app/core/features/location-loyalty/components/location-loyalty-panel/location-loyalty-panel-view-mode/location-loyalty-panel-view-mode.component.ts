import { Component, EnvironmentInjector, Input, ViewContainerRef, inject } from '@angular/core';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { MatDialog } from '@angular/material/dialog';
import { LoyaltyBrandsDialogComponent } from '../../location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, MatExpansionPanelContent } from '@angular/material/expansion';
import { DatePipe } from '@angular/common';
import { YesNoPipe } from '../../../../../../shared/pipes/yes-no.pipe';
import { LoyaltyNoParticipationPipe } from 'app/core/features/location-loyalty/pipes/loyalty-no-participation.pipe';
import { LookupCodesPipe } from 'app/core/features/location-loyalty/pipes/lookup-codes.pipe';
import { LoyaltyExternalUrlPipe } from 'app/core/features/location-loyalty/pipes/loyalty-external-url.pipe';
import { isScheduleDisabledByIs24Hours } from 'app/shared/constants/binary-options.constants';

@Component({
    selector: 'app-location-loyalty-panel-view-mode',
    templateUrl: './location-loyalty-panel-view-mode.component.html',
    styleUrls: ['./../../../location-loyalty.scss'],
    standalone: true,
    imports: [ScrollPanelModule, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, MatExpansionPanelContent, DatePipe, YesNoPipe, LoyaltyNoParticipationPipe, LookupCodesPipe, LoyaltyExternalUrlPipe]
})
export class LocationLoyaltyPanelViewModeComponent {
  private readonly dialog = inject(MatDialog);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly viewContainerRef = inject(ViewContainerRef);

  rightPanelData: ILoyaltyRightPanelResponse;
  brandsDialogWidth = '800px';
  isScheduleDisabledByIs24Hours = isScheduleDisabledByIs24Hours;

  @Input() set rightPanelInfo(newValue: ILoyaltyRightPanelResponse) {
    this.rightPanelData = newValue;
  }

  openBrandsDialog() {
    this.dialog.open(LoyaltyBrandsDialogComponent, {
      data: this.rightPanelData.location,
      width: this.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: this.viewContainerRef,
      injector: this.environmentInjector
    });
  }
}
