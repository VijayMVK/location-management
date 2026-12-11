import { Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow } from '@angular/material/table';
import { IMappingError } from 'app/shared/models/mapping-errors.model';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { LocationSizeOverviewMassUpdateDialogService } from 'app/core/features/location-size/services/location-size-overview-mass-update-dialog.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PARTIAL_SUBMITTED_TABLE_COLUMNS } from 'app/shared/constants/partial-submitted-section-table.constants';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgClass } from '@angular/common';

@Component({
    selector: 'jhi-partial-submitted-section',
    templateUrl: './partial-submitted-section.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [MatPaginator, MatTooltip, FaIconComponent, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, NgClass]
})
export class PartialSubmittedSectionComponent implements OnInit {
    locationSizeOverviewMassUpdateDialogService = inject(LocationSizeOverviewMassUpdateDialogService);

    @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
    @ViewChild(MatSort, { static: true }) sort: MatSort;

    private readonly destroyRef = inject(DestroyRef);

    @Input() mappingErrors: IMappingError[];
    @Input() fileId: number;

    mappingErrorsDataSource: MatTableDataSource<IMappingError> = new MatTableDataSource([]);
    pageSize = ITEMS_PER_PAGE;
    dataSourceFields: any;
    totalRecords: number;

    ngOnInit() {
        this.mappingErrorsDataSource = new MatTableDataSource<IMappingError>(this.mappingErrors);
        this.mappingErrorsDataSource.paginator = this.paginator;
        this.mappingErrorsDataSource.sort = this.sort;
        this.dataSourceFields = PARTIAL_SUBMITTED_TABLE_COLUMNS;
        this.totalRecords = this.mappingErrors.length;
    }

    downloadErrorsFile(): void {
        this.locationSizeOverviewMassUpdateDialogService.downloadErrosFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
        });
    }
}
