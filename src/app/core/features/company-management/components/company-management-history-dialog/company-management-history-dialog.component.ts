import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { HelperService } from 'app/core/services/helper.service';
import { TreeNode, PrimeTemplate } from 'primeng/api';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import {CompanyManagementAddEditService} from '../../services/company-management-add-edit.service';
import {HISTORY_STANDARD_COLUMNS} from 'app/core/features/company-management/costants/company-management-history-table.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass, TitleCasePipe, DatePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';

@Component({
    selector: 'jhi-company-management-history-dialog',
    templateUrl: './company-management-history-dialog.component.html',
    styleUrls: ['../../company-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TreeTableModule, NgClass, PrimeTemplate, MatDialogActions, MatButton, FaIconComponent, TitleCasePipe, DatePipe, YesNoPipe]
})
export class CompanyManagementHistoryDialogComponent implements OnInit, AfterViewInit {
    private readonly companyManagementAddEditService = inject(CompanyManagementAddEditService);
    data = inject(MAT_DIALOG_DATA);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('historyTreeTable', { static: true }) public historyTreeTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);
    
    companyId: number;
    selectedField: CompanyAddEditFormField;
    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    treeTableVerticalScrollbarClass: string;

    constructor() {
        this.selectedField = this.data.selectedField;
        this.companyId = this.data.companyId;
    }

    ngOnInit() {
        this.tableColumns = HISTORY_STANDARD_COLUMNS;
        this.getHistoryData();
    }

    ngAfterViewInit(): void {
        this.fixTableAlignment();
    }

    private fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
            this.helperService.detectChanges(this.cdr);
        });
    }

    getHistoryData(): void {
        this.companyManagementAddEditService
            .getHistory({
                fieldName: this.selectedField.field,
                id: this.companyId
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.rows = this.mapDataToRegularField(resp.body);
            });
    }

    mapDataToRegularField(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: row.historyField.history
            }
        }));
        return treeNodes;
    }
}
