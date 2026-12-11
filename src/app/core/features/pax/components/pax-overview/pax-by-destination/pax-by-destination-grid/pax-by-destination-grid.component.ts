import { AsyncPipe, DecimalPipe, NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTooltip } from '@angular/material/tooltip';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { PaxPeriodValuePipe } from 'app/core/features/pax/pipes/pax-period-value.pipe';
import { HelperService } from 'app/core/services/helper.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { PAX_DESTINATION_FROZEN_COLUMNS, PAX_DESTINATION_MONTH_COLUMN } from 'app/shared/constants/pax-by-destination-table.constants';
import { PAX_BY_DESTINATION } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxByDestinationGridColumn } from 'app/shared/models/pax-by-destination-column.model';
import { IPaxByDestinationRow } from 'app/shared/models/pax-by-destination-row.model';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { _cloneDeep, _uniqBy } from 'app/shared/services/lodash-utils/utils';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';

@Component({
    selector: 'jhi-pax-by-destination-grid',
    templateUrl: './pax-by-destination-grid.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [TableModule, NgClass, PrimeTemplate, PaginatorModule, MatTooltip, AsyncPipe, DecimalPipe, PaxPeriodValuePipe]
})
export class PaxByDestinationGridComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    paxOverviewDataService = inject(PaxOverviewDataService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly paxOverviewService = inject(PaxOverviewService);
    paxGridService = inject(PaxGridService);
    paxOverviewParamsService = inject(PaxOverviewParamsService);

    @ViewChild('paxByDestinationTable') paxByDestinationTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    @Input() period: IPaxPeriod;
    @Input() configuration: IPaxOverviewSelection;
    @Input() granularity;

    paxByDestination = PAX_BY_DESTINATION;
    tableRows: IPaxByDestinationRow[];
    selectedRow: IPaxByDestinationRow[];
    allCols: IPaxByDestinationGridColumn[] = [];
    visibleCols: IPaxByDestinationGridColumn[] = [];
    scrollableColumns: IPaxByDestinationGridColumn[];
    PAGE_SIZE_SCROLLABLE_COLUMNS = 5;
    numberOfFrozenCols: number;
    numberOfScrollableColumns: number;
    rowsPerPage = ITEMS_PER_PAGE;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    lazyLoadEvent: LazyLoadEvent;
    requestParams: any;
    isSearchFilter: boolean;
    currentSearch: string;
    hideZeros: boolean;
    lowerBoundColumn: number;
    upperBoundColumn: number;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor() {
        this.setFrozenColumns();
    }

    private setFrozenColumns(): void {
        this.allCols = _cloneDeep(PAX_DESTINATION_FROZEN_COLUMNS);
    }

    ngOnInit() {
        this.listenToSearchChanges();
    }

    listenToSearchChanges(): void {
        this.paxOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.paxByDestinationTable.reset();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populatePaxByDestinationTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            subregionIds: this.configuration.subregions.map(subregion => subregion.id),
            countryIds: _uniqBy(this.configuration.countries, 'id').map(country => country.id),
            companyIds: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
            includeZeros: !this.hideZeros,
            size: event?.rows,
            page: this.isSearchFilter ? 0 : event?.first / event?.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };

        if (event?.sortField) {
            params.sort = [`${event.sortField},${event?.sortOrder === -1 ? 'desc' : 'asc'}`];
        }

        if (this.isSearchFilter) {
            this.paxByDestinationTable.first = 0;
            this.isSearchFilter = false;
        }

        return params;
    }

    populatePaxByDestinationTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.paxOverviewService.getPaxByDestination(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.setPeriodColumns(resp.body['content']);
                    this.setVisibleColumns();
                    this.setNumberOfColumns();
                    this.tableRows = resp.body['content'].map((row, index) => this.setLabels(row, index));
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.paxByDestinationTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    delete this.selectedRow;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private setNumberOfColumns() {
        this.numberOfFrozenCols = this.visibleCols.filter(col => col.frozen)?.length;
        this.numberOfScrollableColumns = this.visibleCols.filter(col => !col.frozen)?.length;
    }

    setVisibleColumns(): void {
        this.visibleCols = this.allCols.filter(col => col.frozen);
        this.scrollableColumns = this.allCols.filter(col => !col.frozen);
        const visibleScrollableColumns: IPaxByDestinationGridColumn[] = this.scrollableColumns.slice(this.lowerBoundColumn || 0, this.upperBoundColumn || Math.min(this.PAGE_SIZE_SCROLLABLE_COLUMNS, this.scrollableColumns?.length));
        this.visibleCols = [...this.visibleCols, ...visibleScrollableColumns];
    }

    refreshGrid(): void {
        this.populatePaxByDestinationTable();
    }

    setPeriodColumns(rows): void {
        if (!rows?.length) {
            return;
        }
        rows[0].values.sort((a, b) => b.period - a.period);
        for (const [index, period] of rows[0].values.entries()) {
            const column: IPaxByDestinationGridColumn = _cloneDeep(PAX_DESTINATION_MONTH_COLUMN);
            column.header = this.paxGridService.getColumnHeader(period, this.granularity);
            column.frozen = !index;
            const isExist = this.allCols.find(col => col?.header === column?.header);
            if (!isExist) {
                this.allCols.push(column);
            }
        };

    }

    changeColumnsPage(event: PaginatorState): void {
        const cols = this.scrollableColumns.slice(event.first, event.first + event.rows);
        this.visibleCols = this.visibleCols.filter(col => !(!col.frozen && col.field === 'value'));
        this.visibleCols = [...this.visibleCols, ...cols];

        this.upperBoundColumn = event.first + event.rows;
        this.lowerBoundColumn = event.first;
        this.setNumberOfColumns();
    }

    setLabels(row, index: number): IPaxByDestinationRow {
        return {
            ...row,
            id: index,
            subregion: {
                ...row.subregion,
                label: this.helperService.setLabelOnEntity(row.subregion, ['code', 'name'], 'shortName')
            },
            country: {
                ...row.country,
                label: this.helperService.setLabelOnEntity(row.country, ['code', 'name'])
            },
            company: {
                ...row.company,
                label: this.helperService.setLabelOnEntity(row.company, ['code', 'name'])
            },
            operation: {
                ...row.operation,
                label: this.helperService.setLabelOnEntity(row.operation, ['code', 'name'])
            },
            destinationCountry: {
                ...row.destinationCountry,
                label: this.helperService.setLabelOnEntity(row.destinationCountry, ['code', 'name'])
            }
        };
    }

    toggleZeros(): void {
        this.hideZeros = !this.hideZeros;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populatePaxByDestinationTable();
    }

    rowTrackById = (index: number, item: any) => item.id;
}
