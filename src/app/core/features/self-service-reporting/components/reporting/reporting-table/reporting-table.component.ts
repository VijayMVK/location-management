import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { IReportingFilters, ReportingFilters } from 'app/core/features/self-service-reporting/models/reporting-filters.model';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { ReportingDataService } from '../../../services/reporting-data.service';
import { ReportingService } from '../../../services/reporting.service';
import { faBusinessTime } from '@fortawesome/free-solid-svg-icons';
import { REPORTING_TABLE_INFO_MESSAGE } from 'app/shared/constants/location-management-messages.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';
import { RequestParams, SsrRequestParamsService } from 'app/core/features/self-service-reporting/services/ssr-request-params.service';
import { REPORTING_SCROLLABLE_COLUMNS } from 'app/core/features/self-service-reporting/constants/reporting-table.constants';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { GridScrollbarDirective } from '../../../../../../shared/directives/grid-scrollbar.directive';
import { NgStyle, NgClass, AsyncPipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-reporting-table',
    templateUrl: './reporting-table.component.html',
    styleUrls: ['../../../self-service-reporting.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, TableModule, GridScrollbarDirective, PrimeTemplate, NgStyle, NgClass, MultiSelectModule, FormsModule, MatTooltip, MatIcon, AsyncPipe, TitleCasePipe]
})
export class ReportingTableComponent implements OnInit, OnDestroy {
    overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly ssrRequestParamsService = inject(SsrRequestParamsService);
    reportingDataService = inject(ReportingDataService);
    reportingService = inject(ReportingService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly router = inject(Router);

    @Input() showPanel: boolean;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('reportingTable', { static: true }) reportingTable: Table;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);
    requestParams: any;
    currentSearch: string;
    selectedIds: number[] = [];
    gridScrollableCols = REPORTING_SCROLLABLE_COLUMNS;
    tableRows: IReportingRow[] = [];
    filters: IReportingFilters;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent;
    faBusinessTime = faBusinessTime;
    infoMsg: string = REPORTING_TABLE_INFO_MESSAGE;
    destroyRef = inject(DestroyRef);
    INITIAL_SORTING: string;

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.setGridFrozenWidth();
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.REPORTING_TABLE_PARAMS);
    }

    ngOnInit() {
        this.listenToSearchChanges();
        this.setInitialSorting();
    }

    private setInitialSorting(): void {
        this.INITIAL_SORTING = REPORTING_SCROLLABLE_COLUMNS.find(f => f.field = 'scope')?.sortField;
    }

    listenToSearchChanges() {
        this.reportingDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    setGridFrozenWidth(): void {
        this.filters = new ReportingFilters();
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateReportingTable();
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
    }

    clearFilters(): void {
        this.filters = new ReportingFilters();
        this.reportingTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = [];
        }
    }

    getRequestParams(event?: LazyLoadEvent): RequestParams {
        if (event && this.isSearchFilter) {
            event.first = 0;
        }
        const params: RequestParams = this.ssrRequestParamsService.buildRequestParams({
            event,
            lazyLoadEvent: this.lazyLoadEvent,
            currentSearch: this.currentSearch,
            isSearchFilter: this.isSearchFilter,
            defaultSortField: 'id',
            defaultEventSortOrder: 1,
            defaultLazySortOrder: -1
        });
        this.isSearchFilter = false;
        this.getFilterParams(params);
        if (!event) {
            this.firstRecord = this.reportingTable.first + 1;
        }
        return params;
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.gridScrollableCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        for (const field of textFilterFields) {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        };

        const multiselectFilterFields = this.gridScrollableCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (this.filters[field]?.length) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        if (field === 'scope') {
            params.scopes = this.filters.scope.map(scope => scope.label);
        }
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new ReportingFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ids: this.selectedIds || []
            },
            gridHasRows: this.tableRows && !!this.tableRows.length
        };
        this.getFilterParams(tableData.exportParams);
        this.reportingDataService.setTableData(tableData);
    }

    private populateReportingTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.reportingService
            .getReporting(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                { 
                    next: resp => {
                        this.tableRows = resp.body.reportTypes.content;
                        this.totalRecords = this.tableRows.length;
                        this.firstRecord = this.reportingTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.mapMultiselectFilters(resp.body);
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.gridScrollableCols.filter(col => col.filterType === 'multiselect');

        for (const column of multiselectColumns) {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.type === 'object') {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        }
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        responseValues =  responseValues || [];
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            if (column.labelComposition.includes('code')) {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            } else {
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition);
                this[column.filterOptions] = this.helperService.sortByLabel(this[column.filterOptions]);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] | null {
        if (field === 'scope') {
            return resp.scopes;
        }
        return null;
    }

    rowTrackById = (index: number, item: any) => item.id;

    private checkSessionStorage(): void {
        if (!this.isObjectInSessionStorage()) {
            return;
        }
        this.readFromSessionStorage();
        this.updateFiltersFromSessionStorage();
        this.updateSortingFromSessionStorage();
        this.updatePaginatorFromSessionStorage();
        this.clearObjectFromSessionStorage();
    }

    private readFromSessionStorage(): void {
        this.requestParams = this.overviewPageSessionStorageService.readFromSessionStorage();
    }

    private writeToSessionStorage(): void {
        const moduleKeyWords: string[] = ['reporting'];
        const navigatesInModule: boolean = moduleKeyWords.some(word => this.router.url.includes(word));

        const pagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInPage: boolean = pagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInModule || !navigatesInPage) {
            return;
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(this.requestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        setTimeout(() => {
            const allColumns = this.gridScrollableCols;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'reporting');
            if (this.requestParams.query) {
                this.reportingDataService.setCurrentSearch(this.requestParams.query);
            }
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.reportingTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.reportingTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    preview(templateName: string) {
        this.reportingService
            .reportingPreview({ templateName })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
            });
    }

    download(reporting: IReportingRow) {
        this.reportingDataService.setDownloadData(reporting);
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
