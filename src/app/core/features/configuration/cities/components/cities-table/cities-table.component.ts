import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CityFilters, ICityFilters } from 'app/core/features/configuration/cities/models/cities-filters.model';
import { ICity } from 'app/shared/models/city.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { HelperService } from 'app/core/services/helper.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { CitiesDataService } from '../../services/cities-data.service';
import { CitiesService } from '../../services/cities.service';
import {CITIES_ALL_COLUMNS } from 'app/core/features/configuration/cities/constants/cities-table-columns.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { CitiesLockService } from 'app/core/features/configuration/cities/services/cities-lock.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { ClearSelectionComponent } from '../../../../../../shared/components/clear-selection/clear-selection.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { NgClass, AsyncPipe, TitleCasePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { PaginatorTableComponent } from 'app/core/features/configuration/shared/components/paginator-table/paginator-table.component';

@Component({
    selector: 'jhi-cities-table',
    templateUrl: './cities-table.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [
        JhiAlertComponent,
        MatButton,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        MatCheckbox,
        FormsModule,
        ClearSelectionComponent,
        MultiSelectModule,
        NgClass,
        MatTooltip,
        AsyncPipe,
        TitleCasePipe,
        RowSelectedPipe,
        PaginatorTableComponent
    ],
})
export class CitiesTableComponent implements OnInit, OnDestroy {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly citiesLockService = inject(CitiesLockService);
    citiesDataService = inject(CitiesDataService);
    citiesService = inject(CitiesService);
    configTableFilterService = inject(ConfigTableFilterService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('citiesTable', { static: true }) citiesTable: Table;

    private readonly configurationPermissionService = inject(ConfigurationPermissionsService);
    public selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    allCols;
    FILTER_TYPE = FILTER_TYPE;
    innerWidth: number;

    tableRows: ICity[] = [];
    filters: ICityFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.allCols = CITIES_ALL_COLUMNS.filter(col => !(col.field === 'buttons' && this.configurationPermissionService.isHiddenForMostPermissiveRole([USER_ROLE_TYPES.LM_CONFIGURATION_GUEST])));
    }

    ngOnInit() {
        this.filters = new CityFilters();
        this.onResize();
        this.listenToSearchChanges();
        this.listenToGridRefresh();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.citiesDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToGridRefresh() {
        this.citiesDataService
            .getGridRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.populateCitiesTable();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateCitiesTable();
    }

    clearFilters(): void {
        this.filters = new CityFilters();
        this.citiesTable.reset();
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
            this.firstRecord = this.citiesTable.first + 1;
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
        const emptyFilters = new CityFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    openAddEditDialog(city: ICity): void {
        this.citiesLockService.openAddEditDialog(city);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.citiesDataService.setTableData(tableData);
    }

    private populateCitiesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.citiesService
            .getCities(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['content'].map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.citiesTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private setLabelOnAllFields(gridRow: ICity): ICity {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
        };
    }

    rowTrackById = (index: number, item: any) => item.id;

    ngOnDestroy(): void {
        this.selectionService.clearSelections();
    }
}















