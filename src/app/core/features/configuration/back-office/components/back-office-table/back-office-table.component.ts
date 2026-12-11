import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BackOfficeFilters, IBackOfficeFilters } from 'app/core/features/configuration/back-office/models/back-office-filters.model';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { IManagementBackOffice, IBackOffice } from 'app/shared/models/back-office.model';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject, catchError } from 'rxjs';
import { BackOfficeDataService } from '../../services/back-office-data.service';
import { BackOfficeService } from '../../services/back-office.service';
import { BACK_OFFICE_ALL_COLUMNS} from 'app/core/features/configuration/back-office/constants/back-office-table.constants';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { HelperService } from 'app/core/services/helper.service';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FormsModule } from '@angular/forms';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { PaginatorTableComponent } from 'app/core/features/configuration/shared/components/paginator-table/paginator-table.component';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';
import { Page } from 'app/shared/models/page.model';

@Component({
    selector: 'jhi-back-office-table',
    templateUrl: './back-office-table.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [
        MatButton,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        FormsModule,
        NgClass,
        MatCheckbox,
        RouterLink,
        MatTooltip,
        MatDivider,
        AsyncPipe,
        RowSelectedPipe,
        PaginatorTableComponent,
        ConfigurationHiddenForRolesDirective
    ],
})
export class BackOfficeTableComponent implements OnInit, OnDestroy {
    overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    backOfficeDataService = inject(BackOfficeDataService);
    backOfficeService = inject(BackOfficeService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    router = inject(Router);

    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('backOfficeTable', {static: true}) backOfficeTable: Table;

    private readonly destroyRef = inject(DestroyRef);
    
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = BACK_OFFICE_ALL_COLUMNS;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;
    innerWidth: number;

    tableRows: IManagementBackOffice[] = [];
    filters: IBackOfficeFilters;
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS);
    }

    ngOnInit() {
        this.filters = new BackOfficeFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize') onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.backOfficeDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateBackOfficeTable();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        for (const location of this.tableRows) {
            this.selectItem(event, location);
        };
    }

    selectItem(event: MatCheckboxChange, location: any): void {
        const index = this.selectedIds.indexOf(location.id);

        if (index === -1 && event.checked) {
            this.selectedIds.push(location.id);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds.splice(index, 1);
        }
        this.emitTableData();
    }

    clearFilters(): void {
        this.filters = new BackOfficeFilters();
        this.backOfficeTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = [];
        };
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
        };

        this.getFilterParams(params);

        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = this.isSearchFilter ? 0 : event.first / event.rows;
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'lastModifiedDate');
            this.isSearchFilter = false;
        } else {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'lastModifiedDate');
            this.firstRecord = this.backOfficeTable.first + 1;
        }

        return params;
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        for (const field of textFilterFields) {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        };
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new BackOfficeFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ids: this.selectedIds || [],
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.backOfficeDataService.setTableData(tableData);
    }

    private populateBackOfficeTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.backOfficeService
            .getBackOffice(this.requestParams)
            .pipe(
                catchError((err) => {
                    this.loading$.next(false);
                    throw err;
                }),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(resp => this.onDataLoaded(resp));
    }

    private onDataLoaded(resp: Page<IManagementBackOffice>): void {
        this.tableRows = resp.content;
        this.totalRecords = resp.totalElements;
        this.firstRecord = this.backOfficeTable.first + 1;
        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
        this.loading$.next(false);
        this.emitTableData();
        this.helperService.detectChanges(this.cdr);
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
        const moduleKeyWords: string[] = ['back-office'];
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
            const allColumns = this.allCols;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'backOffice');
            if (this.requestParams.query) {
                this.backOfficeDataService.setCurrentSearch(this.requestParams.query);
            }
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.backOfficeTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.backOfficeTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}















