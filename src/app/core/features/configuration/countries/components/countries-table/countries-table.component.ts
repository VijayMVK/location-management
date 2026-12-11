import { ChangeDetectorRef, Component, DestroyRef, HostListener, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CountriesFilters, ICountriesFilters } from 'app/core/features/configuration/countries/models/countries-filters.model';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { IManagementCountry } from 'app/shared/models/country.model';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { CountriesDataService } from '../../services/countries-data.service';
import { CountriesService } from '../../services/countries.service';
import { COUNTRIES_ALL_COLUMNS} from 'app/core/features/configuration/countries/constants/countries-table.constants';
import { HelperService } from 'app/core/services/helper.service';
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
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';
import { PaginatorTableComponent } from 'app/core/features/configuration/shared/components/paginator-table/paginator-table.component';
import { FeatureFlagsService } from 'app/shared/services';
import { FEATURE_FLAG_COUNTRY_FLAGS_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { COUNTRY_FLAG_CLASS_MAP } from 'app/core/features/configuration/countries/constants/country-flags.constants';

@Component({
    selector: 'jhi-countries-table',
    templateUrl: './countries-table.component.html',
    styleUrls: ['../../../configuration-management.scss', './countries-table.component.scss'],
    standalone: true,
    imports: [
        MatButton,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        MatCheckbox,
        FormsModule,
        ClearSelectionComponent,
        NgClass,
        RouterLink,
        MatTooltip,
        MatDivider,
        AsyncPipe,
        RowSelectedPipe,
        ConfigurationHiddenForRolesDirective,
        PaginatorTableComponent
    ],
})
export class CountriesTableComponent implements OnInit, OnDestroy {
    overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    countriesDataService = inject(CountriesDataService);
    countriesService = inject(CountriesService);
    configTableFilterService = inject(ConfigTableFilterService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    router = inject(Router);
    destroyRef? = inject(DestroyRef);

    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('countriesTable', { static: true }) countriesTable: Table;

    selectionService: SelectionService = inject(SelectionService);

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    allCols = COUNTRIES_ALL_COLUMNS;
    FILTER_TYPE = FILTER_TYPE;
    innerWidth: number;

    tableRows: IManagementCountry[] = [];
    filters: ICountriesFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    isCountryFeatureFlagEnabled = signal<boolean>(false);
    private readonly featureFlagsService = inject(FeatureFlagsService);

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS);

        this.featureFlagsService.getIsFeatureFlagEnabled(FEATURE_FLAG_COUNTRY_FLAGS_FEATURE)
            .pipe(takeUntilDestroyed())
            .subscribe({
                next: isEnabled => {
                    this.isCountryFeatureFlagEnabled.set(isEnabled);
                    this.applyFeatureFlag();
                },
                error: () => this.isCountryFeatureFlagEnabled.set(false),
            });
    }

    ngOnInit() {
        this.filters = new CountriesFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.countriesDataService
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
        this.populateCountriesTable();
    }

    clearFilters(): void {
        this.filters = new CountriesFilters();
        this.countriesTable.reset();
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
            this.firstRecord = this.countriesTable.first + 1;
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
        const emptyFilters = new CountriesFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {})
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.countriesDataService.setTableData(tableData);
    }

    private populateCountriesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.countriesService
            .getCountries(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['content'];

                        this.applyFeatureFlag();

                        this.totalRecords = resp.body['totalElements'];
                        this.firstRecord = this.countriesTable.first + 1;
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
        const moduleKeyWords: string[] = ['countries'];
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
        const allColumns = this.allCols;
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'country');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.countriesTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.countriesTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    private applyFeatureFlag(): void {
        if (!this.tableRows) return;

        if (this.isCountryFeatureFlagEnabled()) {
            this.tableRows.forEach(it => it._flagClassCode = this.resolveFlagClass(it));
        }
    }

    private resolveFlagClass(country: IManagementCountry): string {
        const codes = [country.code, country.codeAlternative, country.codeIso];
        for (const code of codes) {
            const flagClass = code ? COUNTRY_FLAG_CLASS_MAP.get(code.toUpperCase()) : undefined;
            if (flagClass) return flagClass;
        }

        return 'hidden-flag';
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
        this.selectionService.clearSelections();
    }
}
