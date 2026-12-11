import { Component, DestroyRef, effect, inject } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { LOYALTY_CAROUSEL_ITEMS } from 'app/core/features/location-loyalty/constants/loyalty-carousel-items.constants';
import { ILoyaltyExportFilters } from 'app/core/features/location-loyalty/models/loyalty-export-filters.model';
import { CommonModule } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { AlertService } from 'app/core/services/alert.service';

@Component({
  selector: 'app-loyalty-overview-actions',
  standalone: true,
  imports: [MatMenuModule, MatTooltipModule, MatButtonModule, FontAwesomeModule, CommonModule],
  templateUrl: './loyalty-overview-actions.component.html',
  styleUrls: ['./loyalty-overview-actions.component.scss']
})

export class LoyaltyOverviewActionsComponent {
  private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);
  private readonly loyaltyOverviewService = inject(LoyaltyOverviewService);
  private readonly parsingInProgressService = inject(ParsingInProgressService);
  private readonly alertService = inject(AlertService);

  private readonly destroyRef = inject(DestroyRef);
  gridHasRows: boolean;
  exportParams: ILoyaltyExportFilters;

  constructor() {
    this.listenToExportParamsChange();
  }

  private listenToExportParamsChange(): void {
    effect(() => {
      const exportData = this.locationLoyaltyDataService.getExportParams()();
      if (!exportData) {
        return;
      }
      this.gridHasRows = exportData.gridHasRows;
      this.mapExportParams(exportData);
    });
  }

  private mapExportParams(exportData): void {
    this.exportParams = exportData.exportParams;
    if (exportData.exportParams?.insertDateClubAvolta?.[0]) {
      this.exportParams.insertDateFrom = exportData.exportParams.insertDateClubAvolta[0];
    }
    if (exportData.exportParams?.insertDateClubAvolta?.[1]) {
      this.exportParams.insertDateTo = exportData.exportParams.insertDateClubAvolta[1];
    }
    if (exportData.exportParams?.preOrder) {
      this.exportParams.preOrder = exportData.exportParams?.preOrder === 'Yes';
    }
  }

  exportStandardExcel(): void {
    this.parsingInProgressService.openParsingInProgressDialog(LOYALTY_CAROUSEL_ITEMS);
    const requestParams = this.setRequestParams();
    this.loyaltyOverviewService
      .exportStandardExcel(requestParams, this.exportParams)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (resp) => {
        this.downloadFile(resp);
        this.parsingInProgressService.closeParsingInProgressDialog();
      },
      error: () => {
        this.parsingInProgressService.closeParsingInProgressDialog();
        this.onError();
      }
    });
  }

  exportDetailedExcel(): void {
    this.parsingInProgressService.openParsingInProgressDialog(LOYALTY_CAROUSEL_ITEMS);
    const requestParams = this.setRequestParams();
    this.loyaltyOverviewService
      .exportDetailedExcel(requestParams, this.exportParams)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (resp) => {
        this.downloadFile(resp);
        this.parsingInProgressService.closeParsingInProgressDialog();
      },
      error: () => {
        this.parsingInProgressService.closeParsingInProgressDialog();
        this.onError();
      }
    });

  }

  private onError(): void {
    this.alertService.error('Export could not be performed!', null, null);
  }

  private setRequestParams() {
    return { sort: this.exportParams.sort };
  }

  private downloadFile(resp: HttpResponse<Blob>) {
    const blob = new Blob([resp.body], { type: 'octet/stream' });
    const filename = resp.headers.get('filename');
    fileSaver.saveAs(blob, filename);
  }
}
