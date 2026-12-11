import { DatePipe, DecimalPipe, NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTooltip } from '@angular/material/tooltip';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { PaxEstimatePipe } from 'app/core/features/pax/pipes/pax-estimate.pipe';
import { PaxPeriodValuePipe } from 'app/core/features/pax/pipes/pax-period-value.pipe';
import { HelperService } from 'app/core/services/helper.service';
import { PAX_BY_TERMINAL_FROZEN_COLUMNS, PAX_BY_TERMINAL_PERIOD_COLUMN } from 'app/shared/constants/pax-by-terminal-table.constants';
import { PAX_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { PaxRowDisplayPipe } from 'app/shared/pipes/pax-row-display.pipe';
import { PaxTooltipPipe } from 'app/shared/pipes/pax-tooltip.pipe';
import { _cloneDeep, _uniqBy } from 'app/shared/services/lodash-utils/utils';
import { PrimeTemplate, TreeNode } from 'primeng/api';
import { PaginatorModule } from 'primeng/paginator';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { TreeTableSearchHighlightDirective, HighlightScrollState } from '../../tree-table-search-highlight/tree-table-search-highlight.directive';
import { TreeTableScrollSyncDirective } from '../../tree-table-scroll-sync/tree-table-scroll-sync.directive';

@Component({
    selector: 'jhi-pax-by-terminal-grid',
    templateUrl: './pax-by-terminal-grid.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [TreeTableModule, NgClass, PrimeTemplate, NgStyle, NgTemplateOutlet, PaginatorModule, MatTooltip, DecimalPipe, PaxRowDisplayPipe, PaxTooltipPipe, PaxEstimatePipe, PaxPeriodValuePipe, TreeTableSearchHighlightDirective, TreeTableScrollSyncDirective]
})
export class PaxByTerminalGridComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    paxOverviewDataService = inject(PaxOverviewDataService);
    helperService = inject(HelperService);
    datePipe = inject(DatePipe);
    paxOverviewService = inject(PaxOverviewService);
    paxGridService = inject(PaxGridService);
    cdr = inject(ChangeDetectorRef);
    paxOverviewParamsService = inject(PaxOverviewParamsService);

    @ViewChild('paxByTerminalTable') paxByTerminalTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);
    
    @Input() period: IPaxPeriod;
    @Input() configuration: IPaxOverviewSelection;
    @Input() granularity;

    shouldRenderGrid: boolean;
    paxByTerminal = PAX_BY_TERMINAL;
    tableRows: TreeNode[] = [];
    gridFrozenColumns: IPaxByTerminalGridColumn[] = [];
    gridScrollableColumns: IPaxByTerminalGridColumn[] = [];
    gridFrozenWidth: number;
    allScrollableColumns: IPaxByTerminalGridColumn[] = [];
    numberOfDisplayedScrollableColumns = 5;
    isSearchFilter: boolean;
    treeTableVerticalScrollbarClass: string;
    selectedNode: TreeNode;
    id = 0;
    hideZeros: boolean;
    currentSearch: string;
    readonly searchHighlightScrollState: HighlightScrollState = {
        shouldScroll: false,
        shouldScrollToFirstRow: false,
    };

    ngOnInit() {
        this.listenToSearchChanges();
        this.resetColumns();
        setTimeout(() => {
            this.populatePaxByTerminalTable();
        });
    }

    resetColumns(): void {
        this.gridFrozenColumns = _cloneDeep(PAX_BY_TERMINAL_FROZEN_COLUMNS);
        this.gridScrollableColumns = [];
        this.allScrollableColumns = [];
        this.shouldRenderGrid = false;
    }

    populatePaxByTerminalTable(): void {
        setTimeout(() => {
            const params: any = {
                subregionIds: this.configuration.subregions.map(subregion => subregion.id),
                countryIds: _uniqBy(this.configuration.countries, 'id').map(country => country.id),
                period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
                isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
            };
            this.paxOverviewService.getTableCountries(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    if (!resp.body?.length) {
                        this.shouldRenderGrid = true;
                        return;
                    }
                    this.setPeriodColumns(resp.body[0].periods);
                    this.setTableToBeScrollable();
                    this.shouldRenderGrid = true;
                    this.tableRows = resp.body.map(country => this.mapCountriesToTreeNodes(country));
                });
            });
    }

    listenToSearchChanges(): void {
        this.paxOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.searchHighlightScrollState.shouldScroll = true;
                if (!this.currentSearch) {
                    this.searchHighlightScrollState.shouldScrollToFirstRow = true;
                }
            });
    }

    refreshGrid(): void {
        this.resetColumns();
        this.populatePaxByTerminalTable();
    }

    private setTableToBeScrollable(): void {
        if (!this.paxGridService.hasScrollableColumns(this.gridScrollableColumns)) {
            this.gridScrollableColumns = _cloneDeep(this.gridFrozenColumns);
            delete this.gridFrozenColumns;
            delete this.gridFrozenWidth;
        }
    }

    setPeriodColumns(periods: IPaxPeriodColumn[]): void {
        for (const [index, period] of periods.entries()) {
            const column: IPaxByTerminalGridColumn = _cloneDeep(PAX_BY_TERMINAL_PERIOD_COLUMN);

            column.header = this.paxGridService.getColumnHeader(period, this.granularity);
            column.uploadedThroughPortal = period.uploadedThroughPortal;
            column.isEstimated = period.isEstimated;

            this.addColumn(column, index);
            this.gridScrollableColumns = this.paxGridService.getScrollableColumns(
                this.allScrollableColumns,
                this.numberOfDisplayedScrollableColumns
            );
        };
    }

    private addColumn(column: IPaxByTerminalGridColumn, index: number) {
        if (index) {
            this.allScrollableColumns = [...this.allScrollableColumns, column];
        } else {
            this.gridFrozenColumns = [...this.gridFrozenColumns, column];
            this.gridFrozenWidth = this.paxGridService.getGridFrozenWidth(this.gridFrozenColumns);
        }
    }

    changeColumnsPage(event: any): void {
        this.gridScrollableColumns = this.allScrollableColumns.slice(event.first, event.first + event.rows);
        this.helperService.detectChanges(this.cdr);
    }

    hasMoreThanOnePage(): boolean {
        return this.allScrollableColumns.length / this.numberOfDisplayedScrollableColumns > 1;
    }

    mapCountriesToTreeNodes(data: any): TreeNode {
        const treeNode: TreeNode = {
            data: {
                ...data,
                id: this.id++,
                country: {
                    ...data.country,
                    label: this.helperService.setLabelOnEntity(data.country, ['code', 'name'])
                },
                subregion: {
                    ...data.subregion,
                    label: this.helperService.setLabelOnEntity(data.subregion, ['code', 'name'], 'shortName')
                }
            },
            leaf: false,
            expanded: false
        };
        return treeNode;
    }

    startMainExpansion(rows: TreeNode[]): void {
        for (const row of rows) {
            this.expandAll(row);
        }
    }

    expandAll(row: TreeNode): void {
        if (row.leaf) {
            return;
        }
        const event = { node: row };
        this.onNodeExpand(event, true);
        row.expanded = true;
    }

    expandAllChildren(node: TreeNode, expandAll: boolean): void {
        if (expandAll && node.children) {
            for (const child of node.children) {
                child.parent = node;
                this.expandAll(child);
            }
        }
    }

    collapseAll(): void {
        for (const row of this.tableRows) {
            row.expanded = false;
        }
        this.tableRows = [...this.tableRows];
    }
    onNodeExpand(event, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        if (node.data.country) {
            this.getCompanies(event, expandAll);
        } else if (node.data.company) {
            this.getOperations(event, expandAll);
        } else if (node.data.operation) {
            this.getTerminals(event, expandAll);
        } else if (node.data.terminal) {
            this.getStores(event, expandAll);
        }
    }

    getCompanies(event, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.data.subregion.id,
            countryId: node.data.country.id,
            companyIds: this.configuration.companies.filter(comp => comp.countryId === node.data.country.id).map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getTableCompanies(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapCompaniesToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.paxByTerminalTable);
                this.expandAllChildren(node, expandAll);
            });
    }

    mapCompaniesToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = data.map(tableRow => ({
            data: {
                ...tableRow,
                id: this.id++,
                company: {
                    ...tableRow.company,
                    label: this.helperService.setLabelOnEntity(tableRow.company, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getOperations(event: any, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.parent.data.subregion.id,
            countryId: node.parent.data.country.id,
            companyId: node.data.company.id,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getOperations(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapOperationsToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapOperationsToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                id: this.id++,
                periods: tableRow.periods,
                operation: {
                    ...tableRow.operation,
                    label: this.helperService.setLabelOnEntity(tableRow.operation, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getTerminals(event: any, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.parent.parent.data.subregion.id,
            countryId: node.parent.parent.data.country.id,
            companyId: node.parent.data.company.id,
            operationId: node.data.operation.id,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getTerminals(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapTerminalsToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapTerminalsToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                ...tableRow,
                id: this.id++,
                terminal: {
                    ...tableRow.terminal,
                    label: this.helperService.setLabelOnEntity(tableRow.terminal, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getStores(event: any, expandAll?: boolean) {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node?.parent?.parent?.parent?.data?.subregion?.id,
            countryId: node?.parent?.parent?.parent?.data?.country?.id,
            companyId: node?.parent?.parent?.data?.company?.id,
            operationId: node?.parent?.data?.operation?.id,
            terminalId: node?.data?.terminal?.id,
            terminalPassengerTypeForPax: node?.data?.terminalPassengerType,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getStores(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapStoresToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapStoresToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                ...tableRow.location,
                id: this.id++,
                periods: tableRow.periods
            },
            leaf: true
        }));
        return treeNodes;
    }

    getValue(col: IPaxByTerminalGridColumn, rowData: any): string {
        let value: string;
        if (col.labelToDisplay) {
            value = rowData[col.field] ? rowData[col.field][col.labelToDisplay] : '';
        } else {
            value = rowData[col.field];
        }
        return value;
    }

    toggleZeros(): void {
        this.hideZeros = !this.hideZeros;
    }

    hasValueOnAtLeastOnePeriod(rowNode): boolean {
        return rowNode?.node?.data?.periods?.some((period: IPaxPeriodColumn) => !!period.value);
    }

    rowTrackById = (index: number, item: any) => {
        if (item.node.data.locationId) {
            return item.node.data.locationId;
        } else if (item.node.data.terminal) {
            return item.node.data.terminal.id;
        } else if (item.node.data.operation) {
            return item.node.data.operation.id;
        } else if (item.node.data.company) {
            return item.node.data.company.id;
        } else if (item.node.data.country) {
            return item.node.data.country.id;
        }
    };
}
