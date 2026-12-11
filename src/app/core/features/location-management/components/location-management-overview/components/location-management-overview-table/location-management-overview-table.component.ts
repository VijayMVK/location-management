import {
  AfterContentChecked,
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import {BehaviorSubject, catchError, EMPTY, finalize, Subject, switchMap} from 'rxjs';

import { HttpResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import {User} from 'app/shared/models/user.model';
import {AccountService} from 'app/core/services/account.service';

import {
  getValuesFromConstant,
  ILocationOverviewFilters,
  LocationOverviewFilters,
} from 'app/shared/models/location-overview-filters.model';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { SIZE_WARNING_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import { REQUEST_STATUS, SHOP_COMPLETE_STATUS } from 'app/shared/constants/location-management-general.constants';
import { LocationManagementOverviewDataService } from '../../../../services/location-management-overview-data.service';
import { LocationManagementOverviewService } from '../../../../services/location-management-overview.service';
import { LOCATION_MANAGEMENT_ALL_COLUMNS } from 'app/shared/constants/location-management-overview-table.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { IDropdownResponse, ILocationDropdowns } from 'app/shared/models/location-management-dropdowns.model';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { UserFiltersService } from 'app/core/services';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { MatDialog } from '@angular/material/dialog';
import { LocationManagementCopyStoreDialogComponent } from 'app/core/features/location-management/components/location-management-copy-store-dialog/location-management-copy-store-dialog.component';
import { ICopyStoreDialogData } from 'app/shared/models/copy-store-dialog-data.model';
import { JhiAlertComponent } from '../../../../../../components/alert/alert.component';
import { UserFiltersComponent } from '../../../../../../../shared/components/user-filters/user-filters.component';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { ClearSelectionComponent } from '../../../../../../../shared/components/clear-selection/clear-selection.component';
import { SliderModule } from 'primeng/slider';
import { CalendarModule } from 'primeng/calendar';
import { NgClass, AsyncPipe, UpperCasePipe, DatePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { YesNoPipe } from '../../../../../../../shared/pipes/yes-no.pipe';
import { StatusPipe } from '../../../../../../../shared/pipes/status.pipe';
import { RowSelectedPipe } from '../../../../../../../shared/pipes/row-selected.pipe';
import { LocationStatusPipe } from '../../../../../../../shared/pipes/location-status.pipe';
import { LocationSizeWarningPipe } from 'app/shared/pipes/location-size-warning.pipe';
import { IsShopCompletePipe } from 'app/shared/pipes/is-shop-complete.pipe';
import { WARNINGS_KPI_FILTER } from 'app/shared/constants/location-management-overview-kpis-constants';
import { LocationHiddenForRolesDirective } from 'app/shared/directives/location-hidden-for-roles.directive';

@Component({
    selector: 'jhi-location-management-overview-table',
    templateUrl: './location-management-overview-table.component.html',
    styleUrl: 'location-management-overview-table.component.scss',
    standalone: true,
    imports: [
        JhiAlertComponent,
        OverlayPanelModule,
        UserFiltersComponent,
        MatButton,
        MatIcon,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        MatCheckbox,
        FormsModule,
        ClearSelectionComponent,
        MultiSelectModule,
        SliderModule,
        CalendarModule,
        NgClass,
        RouterLink,
        MatTooltip,
        MatDivider,
        AsyncPipe,
        UpperCasePipe,
        DatePipe,
        YesNoPipe,
        StatusPipe,
        RowSelectedPipe,
        LocationStatusPipe,
        LocationHiddenForRolesDirective,
        LocationSizeWarningPipe,
        IsShopCompletePipe,
    ],
})
export class LocationManagementOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked, OnDestroy {
    private readonly warningsKpiFilter = WARNINGS_KPI_FILTER;
    private readonly cdr = inject(ChangeDetectorRef);
    helperService = inject(HelperService);
    private readonly locationManagementOverviewService = inject(LocationManagementOverviewService);
    private readonly locationManagementOverviewDataService = inject(LocationManagementOverviewDataService);
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly userFiltersService = inject(UserFiltersService);
    private readonly locationFormService = inject(LocationFormService);
    private readonly alertService = inject(AlertService);
    private readonly accountService = inject(AccountService);
    private readonly router = inject(Router);
    private readonly dialog = inject(MatDialog);

    @ViewChild('locationsTable', { static: true }) locationsTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

    selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly locationRequests$ = new Subject<void>();

    USER_ROLE_TYPES = USER_ROLE_TYPES;

    rowsPerPage: number;
    first: number = 0;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    SIZE_WARNING_TOOLTIP = SIZE_WARNING_TOOLTIP;
    FILTER_TYPE = FILTER_TYPE;
    allCols: IGridColumn[] = [];
    tableRows: ILocationGeneralInfo[] = [];
    filters: ILocationOverviewFilters;
    locationTypeOptions: IDropdownResponse[];
    regions: IDropdownResponse[];
    subregions: IDropdownResponse[];
    clusterOptions: IDropdownResponse[];
    divisionOptions: IDropdownResponse[];
    countryOptions: IDropdownResponse[];
    companyOptions: IDropdownResponse[];
    businessUnits: IDropdownResponse[];
    requestStatusOptions: IDropdownResponse[];
    reportingActiveStatusOptions: IDropdownResponse[];
    completeStatusOptions: IDropdownResponse[];
    locationStatusOptions: IDropdownResponse[];
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;
    kpiStatusList: string[];
    warnings: boolean;

    lazyLoadEvent: LazyLoadEvent;
    userFilters: IUserFilters;
    account: User;
    isScrollable: boolean;
    screenName = 'Location Management';
    populationResponse: HttpResponse<any>;
    minNumberOfScrollableColumns = 2;
    scrollableBodyEventsTimeout: ReturnType<typeof setTimeout>;
    updateFiltersTimeout: ReturnType<typeof setTimeout>;
    kpisTimeout: ReturnType<typeof setTimeout>;
    isVisible = true;
    COPY_STORE_DIALOG_WIDTH = '700px';

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS);
        this.listenToLocationRequests();
    }

    ngOnInit() {
        this.listenToSearchChanges();
        this.listenToKpiSelection();
        this.getUserIdentity();
        this.filters = new LocationOverviewFilters();
    }

    private closeDropdowns($event: any): void {
        this.locationFormService.closeSelectableFields(this.multiselectFilters, $event);
    }

    private getUserIdentity(): void {
        void this.accountService.identity().then((account: User) => {
            this.account = account;
            this.getUserFilters();
        });
    }

    saveUserFilters($event): void {
        this.overlayPanelUserFilters?.hide();
        const newFilters = { ...this.userFilters?.filters as any };
        const keys = Object.keys(newFilters || {});
        for (const key of keys) {
            const newFilter = $event?.find(filter => filter.field === key);
            newFilters[key] = !!newFilter?.isVisible;
        }

        const userFilters = {
            ...this.userFilters,
            login: this.account?.login,
            screenName: this.screenName,
            filters: JSON.stringify(newFilters),
        };

        this.userFiltersService.saveUserFilters(userFilters).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (resp) => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp.body.filters),
                };
                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.displaySuccessViaAlert();
            },
            error: (err) => {
                this.displayErrorViaAlert();
            }
        });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent?.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.kpiStatusList ? { requestStatuses: this.kpiStatusList } : {}),
            ...(this.warnings ? { warnings: !!this.warnings } : {}),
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
            if (this.lazyLoadEvent && !this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'lastModifiedDate');
            this.firstRecord = this.first + 1;
        }

        return params;
    }

    setGridScrollableColumns(): void {
        this.allCols = [...LOCATION_MANAGEMENT_ALL_COLUMNS].filter(
            col => (col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible) && !this.isHiddenByRole(col)
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    private isHiddenByRole(col: IGridColumn): boolean {
        if (!col.hiddenFor) {
            return false;
        }
        const mostPermissiveRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
        return col.hiddenFor.includes(mostPermissiveRole.value);
    }

    displayErrorViaAlert(): void {
        this.alertService.error('Filters could not pe updated!');
    }

    displaySuccessViaAlert(): void {
        this.alertService.success('Filters have been successfully saved');
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterContentChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateLocationsTable();
    }

    listenToSearchChanges(): void {
        this.locationManagementOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToKpiSelection(): void {
        this.locationManagementOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(statusList => {
                if (statusList?.includes(this.warningsKpiFilter)) {
                    this.kpiStatusList = [];
                    this.warnings = true;
                } else if (statusList?.length) {
                    this.kpiStatusList = statusList;
                    this.warnings = false;
                }
                this.currentSearch = null;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    performFilterSearch($event, col, filterType): void {
        this.locationsTable?.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    private getUserFilters(): void {
        const params = {
            login: this.account?.login,
            screenName: this.screenName,
        };

        this.userFiltersService.getUserFilters(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.userFilters = {
                ...resp.body,
                screenName: this.screenName,
                filters: JSON.parse(resp.body.filters),
            };

            this.setGridScrollableColumns();
        });
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        for (const field of textFilterFields) {
            if (this.filters?.[field]) {
                params[field] = this.filters[field];
            }
        }

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (this.filters?.[field]) {
                this.getParamsFromObjectMultiselect(col, params);
            }
        }

        const dateRangeFilterFields = this.allCols.filter(col => col.filterType === 'dateRange').map(col => col.filterField);
        for (const field of dateRangeFilterFields) {
            if (this.filters?.[field]) {
                params[field] = this.filters[field]
                    .filter((date: Date) => !!date)
                    .map((date: Date) => {
                        const [day, month, year] = [
                            date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                            date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                            date.getFullYear(),
                        ];
                        return [day, month, year].join('/');
                    });
            }
        }
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        const ids = this.filters?.[field]?.map(val => val?.id ?? val?.code ?? val);
        if (this.filters?.[field]?.length) {
            switch(field) {
                case 'locationStatus':
                    params.locationStatuses = this.filters.locationStatus.map(val => this.getFilterValueName(val));
                    return;
                case 'locationType':
                    params.locationTypes = this.filters.locationType.map(val => this.getFilterValueName(val));
                    return;
                case 'requestStatus':
                    params.requestStatuses = this.filters.requestStatus.map(val => this.getFilterValueName(val));
                    return;
                case 'reportingActiveStatus':
                    params.reportingActiveStatuses = this.filters.reportingActiveStatus.map(val => this.getFilterValueName(val));
                    return;
                case 'completeStatus':
                    params.completeStatuses = this.filters.completeStatus.map(val => this.getFilterValueName(val));
                    return;
                case 'wasCopied':
                    params.wasCopiedOptions = this.filters.wasCopied.map(val => this.getFilterValueName(val));
                    return;
            }
        }
        if (ids?.length) {
            params[`${field}Ids`] = ids;
        }
    }

    private getFilterValueName(value: any): string {
        return value?.name ?? value?.label;
    }

    openCopyStoreDialog(locationId: number): void {
        const dialogData: ICopyStoreDialogData = {locationId};
        blurActiveElement();
        this.dialog.open(LocationManagementCopyStoreDialogComponent, {
            data: dialogData,
            width: this.COPY_STORE_DIALOG_WIDTH,
            autoFocus: false,
            restoreFocus: false
        });
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                requestStatuses: this.kpiStatusList || [],
                warnings: !!this.warnings,
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.locationManagementOverviewDataService.setTableData(tableData);
    }

    private populateLocationsTable(): void {
        this.locationRequests$.next();
    }

    private listenToLocationRequests(): void {
        this.locationRequests$.pipe(
            switchMap(() => {
                let requestActive = true;
                // Defer loading to avoid change-detection errors, but ignore finished or cancelled requests.
                queueMicrotask(() => {
                    if (requestActive) {
                        this.loading$.next(true);
                    }
                });
                return this.locationManagementOverviewService.filterLocations(this.requestParams).pipe(
                    catchError(() => {
                        this.alertService.error('Locations could not be loaded!');
                        return EMPTY;
                    }),
                    finalize(() => {
                        requestActive = false;
                        this.loading$.next(false);
                    })
                );
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['locations'].content.map(el => {
                        el.id = el.locationId;
                        return el;
                    });
                    this.totalRecords = resp.body['locations']['totalElements'];
                    this.rowsPerPage = this.totalRecords ? resp.body?.['locations']?.['size'] : this.locationsTable?.rows;;
                    this.first = (resp.body?.['locations']?.['number'] ?? 0) * this.rowsPerPage;
                    this.firstRecord = this.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                }
        });
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = LOCATION_MANAGEMENT_ALL_COLUMNS.filter(col => col.filterType === 'multiselect');
        const dropdowns = this.getDropdownsFromResponse(resp);

        for (const column of multiselectColumns) {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, dropdowns);
            this.mapObjectMultiselectFilters(column, responseValues);
        };
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: IDropdownResponse[] = []): void {
        if (!this.filters?.[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues;
        }
        this.syncSelectedFilterValuesWithOptions(column);
    }

    private syncSelectedFilterValuesWithOptions(column: IGridColumn): void {
        const selectedValues = this.filters?.[column.filterField];
        const options: IDropdownResponse[] = this[column.filterOptions];
        if (!selectedValues?.length || !options?.length) {
            return;
        }
        this.filters[column.filterField] = selectedValues.map(selected => this.findMatchingFilterOption(options, selected) ?? selected);
    }

    private findMatchingFilterOption(options: IDropdownResponse[], selected: any): IDropdownResponse | undefined {
        if (!selected?.name && selected?.label) {
            return options.find(option => option?.name === selected.label);
        }
        return options.find(option => option?.id === selected?.id);
    }

    private getMultiselectValuesByColumnField(field: string, dropdowns: ILocationDropdowns): IDropdownResponse[] {
        switch (field) {
            case 'locationType':
                return this.buildDropdownResponsesFromArray(dropdowns?.locationTypes);
            case 'region':
                return this.buildDropdownResponsesFromArray(dropdowns?.regions);
            case 'subRegion':
                return this.buildDropdownResponsesFromArray(dropdowns?.subregions);
            case 'cluster':
                return this.buildDropdownResponsesFromArray(dropdowns?.clusters);
            case 'division':
                return this.buildDropdownResponsesFromArray(dropdowns?.divisions);
            case 'country':
                return this.buildDropdownResponsesFromArray(dropdowns?.countries);
            case 'company':
                return this.buildDropdownResponsesFromArray(dropdowns?.companies);
            case 'requestStatus':
                if (this.kpiStatusList?.length) {
                    return this.buildDropdownResponsesFromArray(this.kpiStatusList);
                }
                return this.buildDropdownResponsesFromArray(getValuesFromConstant(REQUEST_STATUS));
            case 'shopStatus':
                return this.buildDropdownResponsesFromArray(getValuesFromConstant(SHOP_COMPLETE_STATUS));
            case 'locationStatus':
                return this.buildDropdownResponsesFromArray(dropdowns?.locationStatuses);
            case 'businessUnit':
                return this.buildDropdownResponsesFromArray(dropdowns?.businessUnits);
            case 'reportingActiveStatus':
                return this.buildDropdownResponsesFromArray(dropdowns?.reportingActiveStatuses);
            case 'wasCopied':
                return this.buildDropdownResponsesFromArray(dropdowns?.wasCopiedOptions);
        }
        return [];
    }

    private buildDropdownResponsesFromArray(values: any[]): IDropdownResponse[] {
        if (!values) {
            return [];
        }
        return values.map((value, index) => {
            if (typeof value === 'object' && value !== null) {
                const id = value.id ?? (value).code ?? index;
                const name = value.name ?? value.label ?? value.value ?? '';
                const code = value.code;
                return { id, name, code };
            }
            return { id: index, name: value };
        });
    }

    private getDropdownsFromResponse(resp: any): ILocationDropdowns | undefined {
        return (resp?.body?.dropdowns as ILocationDropdowns) || undefined;
    }

    rowTrackById = (index: number, item: any) => item.locationId;

    clearFilters(): void {
        this.filters = new LocationOverviewFilters();
        this.locationsTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = [];
        }
    }

    isEditDisabled(location: ILocationGeneralInfo): boolean {
        return this.locationManagementPermissionsService.isEditDisabled(location.requestStatus);
    }

    private checkSessionStorage(): void {
        if (!this.isObjectInSessionStorage()) {
            return;
        }
        this.readFromSessionStorage();
        this.updateKpiFromSessionStorage();
        this.updateFiltersFromSessionStorage();
        this.updateSortingFromSessionStorage();
        this.updatePaginatorFromSessionStorage();
        this.clearObjectFromSessionStorage();
    }

    private readFromSessionStorage(): void {
        this.requestParams = this.overviewPageSessionStorageService.readFromSessionStorage();
    }

    private writeToSessionStorage(): void {
        const locationModuleKeyWords: string[] = ['locations'];
        const navigatesInLocationsModule: boolean = locationModuleKeyWords.some(word => this.router.url.includes(word));

        const locationPagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInLocationsPage: boolean = locationPagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInLocationsModule || !navigatesInLocationsPage) {
            return;
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(this.requestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        this.updateFiltersTimeout = setTimeout(() => {
            const allColumns = LOCATION_MANAGEMENT_ALL_COLUMNS;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'location');
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.locationsTable, this.requestParams);
        if (!this.requestParams?.sort?.length) {
            this.requestParams.sort = this.helperService.sort(this.lazyLoadEvent.sortField, -1, 'lastModifiedDate');
        }
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.locationsTable, this.requestParams);
    }

    private updateKpiFromSessionStorage(): void {
        if (this.requestParams?.warnings) {
            this.kpisTimeout = setTimeout(() => {
                this.locationManagementOverviewDataService.setCurrentSearch(this.requestParams?.query ?? null);
                this.locationManagementOverviewDataService.setCurrentKpiStatusList([this.warningsKpiFilter]);
            });
        }
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
        this.selectionService.clearSelections();
        clearInterval(this.scrollableBodyEventsTimeout);
        clearInterval(this.updateFiltersTimeout);
        clearInterval(this.kpisTimeout);
    }
}
