import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { IOperationRow } from 'app/core/features/configuration/operations/models/operation-table-row.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OPERATIONS_COMPANIES_TABLE_COLUMNS, OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS } from 'app/core/features/configuration/operations/constants/operations-dialog-table.constants';
import { HelperService } from 'app/core/services/helper.service';
import { Table, TableModule } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { BehaviorSubject } from 'rxjs';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, AsyncPipe, TitleCasePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-operations-dialog',
    templateUrl: './operations-dialog.component.html',
    styleUrls: ['../../../../configuration-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TableModule, PrimeTemplate, NgClass, MatTooltip, MatDialogActions, MatButton, FaIconComponent, AsyncPipe, TitleCasePipe]
})
export class OperationsDialogComponent implements OnInit, AfterViewChecked, AfterViewInit {
    data = inject(MAT_DIALOG_DATA);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('dialogTable') dialogTable!: Table | TreeTable;

    tableColumns;
    tableRows: IOperationRow[];
    operation: IOperationRow;
    display: string;
    hasVerticalScrollbar = false;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor() {
        this.operation = this.data.operation;
        this.display = this.data.display;
    }

    ngOnInit() {
        queueMicrotask(() => this.loading$.next(true));
        this.setTableColumnsAndRows();
        queueMicrotask(() => this.loading$.next(false));
    }

    ngAfterViewChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.hasVerticalScrollbar = this.helperService.gridHasVerticalScrollbar(this.dialogTable);
        });
    }

    private setTableColumnsAndRows(): void {
        switch (this.display) {
            case 'companies':
                this.tableColumns = OPERATIONS_COMPANIES_TABLE_COLUMNS;
                this.tableRows = structuredClone(this.operation.companies);
                break;
            case 'transitLocations':
                this.tableColumns = OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS;
                this.tableRows = structuredClone(this.operation.transitLocations);
                for (const row of this.tableRows) {
                    row.type = row.type ? row.type.name : '';
                }
                break;
        }
    }

    rowTrackById = (index: number, item: any) => item.id;

}















