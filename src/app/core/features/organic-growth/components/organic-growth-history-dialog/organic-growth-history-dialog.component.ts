import { AfterViewInit, ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { TreeNode, PrimeTemplate } from 'primeng/api';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import { HISTORY_STANDARD_COLUMNS } from 'app/core/features/organic-growth/constants/organic-growth-history-dialog.constants';
import { IOrganicGrowthHistory, IOrganicGrowthHistoryData } from 'app/core/features/organic-growth/models/organic-growth.model';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass, TitleCasePipe, DatePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';

@Component({
    selector: 'jhi-organic-growth-history-dialog',
    templateUrl: './organic-growth-history-dialog.component.html',
    styleUrls: ['../../organic-growth.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TreeTableModule, NgClass, PrimeTemplate, MatTooltip, MatDialogActions, MatButton, FaIconComponent, TitleCasePipe, DatePipe, YesNoPipe, ScopePipe]
})
export class OrganicGrowthHistoryDialogComponent implements OnInit, AfterViewInit {
    data = inject<IOrganicGrowthHistoryData>(MAT_DIALOG_DATA);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('historyTreeTable', { static: true }) historyTreeTable: TreeTable;

    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    treeTableVerticalScrollbarClass: string;

    ngOnInit() {
        this.tableColumns = HISTORY_STANDARD_COLUMNS;
        this.rows = this.mapDataToRegularField(this.data?.history ?? []);
    }

    ngAfterViewInit(): void {
        this.fixTableAlignment();
    }

    fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
            this.helperService.detectChanges(this.cdr);
        });
    }

    mapDataToRegularField(history: IOrganicGrowthHistory[]): TreeNode[] {
        const treeNodes = history?.map(row => ({
            data: {
                ...row,
                history: row?.historyField?.history
            }
        }));
        return treeNodes;
    }
}
