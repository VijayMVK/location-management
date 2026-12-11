import { ChangeDetectorRef, Component, DestroyRef, HostListener, Injector, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';
import { ITransitLocationFilters, TransitLocationFilters } from 'app/core/features/configuration/transit-locations/models/transit-location-filters.model';
import { ITransitLocationRow } from 'app/core/features/configuration/transit-locations/models/transit-location-table-row.model';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { TransitLocationsDataService } from '../../services/transit-locations-data.service';
import { TransitLocationsService } from '../../services/transit-locations.service';
import { TransitLocationsDialogComponent } from './transit-locations-dialog/transit-locations-dialog.component';
import { TRANSIT_LOCATIONS_ALL_COLUMNS } from 'app/core/features/configuration/transit-locations/constants/transit-locations-table.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { ClearSelectionComponent } from '../../../../../../shared/components/clear-selection/clear-selection.component';
import { NgClass, AsyncPipe, TitleCasePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';
import { PaginatorTableComponent } from 'app/core/features/configuration/shared/components/paginator-table/paginator-table.component';

@Component({
    selector: 'jhi-transit-locations-table',
    templateUrl: './transit-locations-table.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [
        MatButton,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        MatCheckbox,
        FormsModule,
        ClearSelectionComponent,
        MultiSelectModule,
        NgClass,
        RouterLink,
        MatTooltip,
        MatDivider,
        AsyncPipe,
        TitleCasePipe,
        RowSelectedPipe,
        ConfigurationHiddenForRolesDirective,
        PaginatorTableComponent
    ],
})
export class TransitLocationsTableComponent implements OnInit, OnDestroy {
    overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    transitLocationsDataService = inject(TransitLocationsDataService);
    transitLocationsService = inject(TransitLocationsService);
    configTableFilterService = inject(ConfigTableFilterService);
    selectionService = inject(SelectionService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly dialog = inject(MatDialog);
    private readonly injector = inject(Injector);
    private readonly router = inject(Router);

    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('transitLocationsTable', { static: true }) transitLocationsTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    allCols = TRANSIT_LOCATIONS_ALL_COLUMNS;
    FILTER_TYPE = FILTER_TYPE;
    innerWidth: number;

    tableRows: ITransitLocationRow[] = [];
    filters: ITransitLocationFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.TRANSIT_LOCATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.filters = new TransitLocationFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.transitLocationsDataService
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
        this.populateTransitLocationsTable();
    }

    clearFilters(): void {
        this.filters = new TransitLocationFilters();
        this.transitLocationsTable.reset();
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
            this.firstRecord = this.transitLocationsTable.first + 1;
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

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (!!this.filters[field] && !!this.filters[field].length) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        };
    }

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        if (field === 'type') {
            params.types = this.filters.type.map(transitLocationTypeObject => transitLocationTypeObject.label);
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        if (col.field === 'type') {
            params['types'] = this.filters.type.map(val => val.name);
        } else {
            params[`${field}Ids`] = this.filters[field].map(val => val.id);
        }
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new TransitLocationFilters();
        return _isEqual(this.filters, emptyFilters);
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
        this.transitLocationsDataService.setTableData(tableData);
    }

    private populateTransitLocationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.transitLocationsService
            .getTransitLocations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['transitLocations']['content'].map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.body['transitLocations']['totalElements'];
                    this.firstRecord = this.transitLocationsTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.mapMultiselectFilters(resp);
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const column of multiselectColumns) {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.type === 'object') {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        };
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues?.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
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

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        switch (field) {
            case 'type':
                return resp.body.types;
            case 'country':
                return resp.body.countries;
            case 'cities':
                return resp.body.cities;
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: ITransitLocationRow): ITransitLocationRow {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
            cities: this.helperService.addLabelToElements(gridRow.cities, ['name']),
            type: { ...gridRow.type, label: this.helperService.setLabelOnEntity(gridRow.type, ['name']) },
        };
    }

    getTerminalsForPopUp(location: ITransitLocationRow): void {
        this.openLocationsPopUp(location);
    }

    openLocationsPopUp(location: ITransitLocationRow) {
        this.dialog.open(TransitLocationsDialogComponent, {
            data: { transitLocation: location },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            injector: this.injector,
        });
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
        const moduleKeyWords: string[] = ['transit-locations'];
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
        const allColumns = TRANSIT_LOCATIONS_ALL_COLUMNS;
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'transit-locations');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.transitLocationsTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.transitLocationsTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
        this.selectionService.clearSelections();
    }
}















