import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { ReportingDataService } from 'app/core/features/self-service-reporting/services/reporting-data.service';
import { NgClass } from '@angular/common';
import { ReportingTableComponent } from './reporting-table/reporting-table.component';
import { ReportPanelComponent } from './report-panel/report-panel.component';

@Component({
    selector: 'jhi-reporting',
    templateUrl: './reporting.component.html',
    styleUrls: ['../../self-service-reporting.scss'],
    standalone: true,
    imports: [NgClass, ReportingTableComponent, ReportPanelComponent]
})
export class ReportingComponent implements OnInit {
    reportingDataService = inject(ReportingDataService);

    destroyRef = inject(DestroyRef);
    showPanel = false;
    panelData: IReportingRow = <IReportingRow>{};

    ngOnInit() {
        this.listenToDownloadChanges();
    }

    listenToDownloadChanges() {
        this.reportingDataService
            .getDownloadData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: IReportingRow) => {
                this.panelData = resp;
                this.openPanel();
            });
    }

    openPanel() {
        this.showPanel = true;
    }

    closePanel() {
        this.showPanel = false;
    }
}
