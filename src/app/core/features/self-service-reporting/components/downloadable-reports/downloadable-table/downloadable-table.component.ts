import { AsyncPipe, DatePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faBusinessTime } from '@fortawesome/free-solid-svg-icons';
import { ReportStatusClassPipe } from 'app/core/features/self-service-reporting/pipes/report-status-class.pipe';
import { RequestParams, SsrRequestParamsService } from 'app/core/features/self-service-reporting/services/ssr-request-params.service';
import { SelfServiceReportingService } from 'app/core/services';
import { HelperService } from 'app/core/services/helper.service';
import { REPORTING_SCROLLABLE_COLUMNS } from 'app/core/features/self-service-reporting/constants/downloadable-table.constants';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';
import { DownloadableReportsFilters, IDownloadableReportsFilters } from 'app/core/features/self-service-reporting/models/downloadable-reports-filters.model';
import { IDownloadableReportsRow } from 'app/core/features/self-service-reporting/models/downloadable-reports-table-row.model';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import * as fileSaver from 'file-saver';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { DownloadableReportsDataService } from '../../../services/downloadable-reports-data.service';
import { DownloadableReportsService } from '../../../services/downloadable-reports.service';

@Component({
    selector: 'jhi-downloadable-table',
    templateUrl: './downloadable-table.component.html',
    styleUrls: ['../../../self-service-reporting.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, TableModule, PrimeTemplate, NgStyle, NgClass, MultiSelectModule, FormsModule, MatTooltip, AsyncPipe, TitleCasePipe, DatePipe, ReportStatusClassPipe]
})
export class DownloadableTableComponent implements OnInit, OnDestroy {
    overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    downloadableReportsDataService = inject(DownloadableReportsDataService);
    private readonly ssrRequestParamsService = inject(SsrRequestParamsService);
    downloadableReportsService = inject(DownloadableReportsService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly router = inject(Router);
    private readonly selfServiceReportingService = inject(SelfServiceReportingService);

    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('downloadableTable') downloadableTable: Table;
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);
    requestParams: any;
    currentSearch: string;
    selectedIds: number[] = [];
    gridScrollableCols = REPORTING_SCROLLABLE_COLUMNS;
    tableRows: IDownloadableReportsRow[] = [];
    filters: IDownloadableReportsFilters;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent;
    faBusinessTime = faBusinessTime;
    readonly ReportStatus = ReportStatus;
    destroyRef = inject(DestroyRef);

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.setGridFrozenWidth();
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.REPORTING_TABLE_PARAMS);
    }

    ngOnInit() {
        this.listenToSearchChanges();
        this.listenToTableRefresh();
    }

    listenToTableRefresh(): void {
        this.selfServiceReportingService.downloadableReportsTableRefresh$
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                if (this.lazyLoadEvent) {
                    this.populateDownloadableTable();
                }
            });
    }

    listenToSearchChanges() {
        this.downloadableReportsDataService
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
        this.filters = new DownloadableReportsFilters();
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateDownloadableTable();
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
    }

    clearFilters(): void {
        this.filters = new DownloadableReportsFilters();
        this.downloadableTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = null;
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
            defaultSortField: 'requestedAt',
            defaultEventSortOrder: -1,
            defaultLazySortOrder: -1,
            noEventSortOrderOverride: -1
        });
        this.isSearchFilter = false;
        this.getFilterParams(params);
        if (!event) {
            this.firstRecord = this.downloadableTable.first + 1;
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
        }

        const multiselectFilterFields = this.gridScrollableCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (this.filters[field]?.length) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                }
            }
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new DownloadableReportsFilters();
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
        this.downloadableReportsDataService.setTableData(tableData);
    }

    private populateDownloadableTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.downloadableReportsService
            .getDownloadableReports(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => this.onDataLoaded(resp, true),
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
            if (column?.labelComposition?.includes('code')) {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            } else {
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition);
                this[column.filterOptions] = this.helperService.sortByLabel(this[column.filterOptions]);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        if (field === 'country') {
            return resp.body.countries;
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: IDownloadableReportsRow): IDownloadableReportsRow {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) }
        };
    }

    rowTrackById = (index: number, item: any) =>
        item?.reportId?.id != null && item?.requestedAt
            ? `${item.reportId.id}-${item.requestedAt}`
            : item?.id ?? index;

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
        const moduleKeyWords: string[] = ['downloadableReports'];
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
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'downloadableReports');
            if (this.requestParams.query) {
                this.downloadableReportsDataService.setCurrentSearch(this.requestParams.query);
            }
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.downloadableTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.downloadableTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    private onDataLoaded(resp: any, setLoading?: boolean): void {
        const content = resp.body?.['content'] ?? [];
        this.tableRows = content.map(row => this.setLabelOnAllFields(row));
        this.totalRecords = resp.body['totalElements'];
        this.firstRecord = this.downloadableTable.first + 1;
        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
        this.mapMultiselectFilters(resp);
        if (setLoading) {
            this.loading$.next(false);
        }
        this.emitTableData();
        this.helperService.detectChanges(this.cdr);
    }

    download(requestType: string, id: string) {
        this.downloadableReportsService
            .downloadableReportsPreview(id, { requestType, reportId: id })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
            });
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
