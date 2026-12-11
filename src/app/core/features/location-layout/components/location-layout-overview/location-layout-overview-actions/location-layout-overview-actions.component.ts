import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';

import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LOCATION_CAROUSEL_ITEMS } from 'app/shared/constants/location-carousel.constants';
import { DatePipe } from '@angular/common';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-location-layout-overview-actions',
    templateUrl: './location-layout-overview-actions.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, FaIconComponent]
})
export class LocationLayoutOverviewActionsComponent implements OnInit {
    private readonly locationLayoutOverviewService = inject(LocationLayoutOverviewService);
    private readonly locationLayoutOverviewDataService = inject(LocationLayoutOverviewDataService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly datePipe = inject(DatePipe);

    @Input() unitOfMeasure: string;

    gridHasRows: boolean;
    exportParams: any = {};
    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.locationLayoutOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const { ...requestParams } = this.exportParams;
        requestParams.uom = this.unitOfMeasure;
        requestParams.period = this.datePipe.transform(new Date(), 'dd/MM/yyyy');
        if (this.selectionService?.selectedIds) {
            requestParams.ids = this.selectionService.selectedIds;
        }
        this.parsingInProgressService.openParsingInProgressDialog(LOCATION_CAROUSEL_ITEMS);
        this.locationLayoutOverviewService.export(requestParams)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            },
            error: () => {
                this.parsingInProgressService.closeParsingInProgressDialog();
            }
        });
    }
}
