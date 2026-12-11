import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, ViewChild, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { ITransitLocationRow } from 'app/core/features/configuration/transit-locations/models/transit-location-table-row.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITerminal } from 'app/shared/models/terminal.model';
import { TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS } from 'app/core/features/configuration/transit-locations/constants/transit-locations-dialog-table.constants';
import { HelperService } from 'app/core/services/helper.service';
import { Table, TableModule } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { BehaviorSubject } from 'rxjs';
import { MatTooltip } from '@angular/material/tooltip';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-transit-locations-dialog',
    templateUrl: './transit-locations-dialog.component.html',
    styleUrls: ['../../../../configuration-management.scss'],
    standalone: true,
    imports: [
        MatDialogClose,
        MatDialogTitle,
        MatTooltip,
        CdkScrollable,
        MatDialogContent,
        TableModule,
        PrimeTemplate,
        NgClass,
        MatDialogActions,
        MatButton,
        FaIconComponent,
        AsyncPipe,
    ],
})
export class TransitLocationsDialogComponent implements AfterViewChecked, AfterViewInit {
    data = inject(MAT_DIALOG_DATA);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('terminalsTable') terminalsTable!: Table | TreeTable;

    tableColumns = TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS;
    tableRows: ITerminal[];
    transitLocation: ITransitLocationRow;
    hasVerticalScrollbar = false;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor() {
        queueMicrotask(() => this.loading$.next(true));
        this.transitLocation = this.data.transitLocation;
        this.tableRows = this.data.transitLocation.terminals;
        queueMicrotask(() => this.loading$.next(false));
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.hasVerticalScrollbar = this.helperService.gridHasVerticalScrollbar(this.terminalsTable);
        });
    }

    rowTrackById = (index: number, item: any) => item.id;
}















