import { DatePipe, NgClass, AsyncPipe, UpperCasePipe, DecimalPipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import {
    ChangeDetectorRef,
    Component,
    DestroyRef,
    EventEmitter,
    HostListener,
    inject,
    Input,
    OnDestroy,
    OnInit,
    Output,
    QueryList,
    ViewChild,
    ViewChildren
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { User } from 'app/shared/models/user.model';
import { AccountService } from 'app/core/services/account.service';
import { ILocationSizeGeneralInfo } from 'app/shared/models/location-size-general-info.model';
import {
    ILocationSizeOverviewFilters,
    LocationSizeOverviewFilters,
    getValuesFromConstant
} from 'app/shared/models/location-size-overview-filters.model';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { resetTime } from 'app/shared/constants/datepicker-formats.constants';
import { SIZE_WARNING_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { moment } from 'app/shared/services/moment-util';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject, Observable } from 'rxjs';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeSpecificFiltersService } from 'app/core/features/location-size/services/location-size-specific-filters.service';
import { UserFiltersService } from 'app/core/services';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { DATA_ACCURACY_STATUS } from 'app/shared/constants/location-size-data-accuracy-status.constants';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { LOCATION_SIZE_ALL_COLS } from 'app/shared/constants/location-size-overview-table.constants';
import { pickLocationSizeOverviewDisplayValue } from 'app/shared/utils/location-size-unit.utils';
import { formatShopSizeDisplay } from 'app/shared/utils/shop-size-unit.utils';
import { IDropdownResponse, ILocationSizeDropdowns } from 'app/shared/models/location-size-dropdowns.model';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { LocationSizeTableOverlayPanelComponent } from './location-size-table-overlay-panel/location-size-table-overlay-panel.component';
import { UserFiltersComponent } from '../../../../../shared/components/user-filters/user-filters.component';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { ClearSelectionComponent } from '../../../../../shared/components/clear-selection/clear-selection.component';
import { SliderModule } from 'primeng/slider';
import { CalendarModule } from 'primeng/calendar';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { LocationSizeTrafficLightComponent } from '../location-size-traffic-light/location-size-traffic-light.component';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { StatusPipe } from '../../../../../shared/pipes/status.pipe';
import { RowSelectedPipe } from '../../../../../shared/pipes/row-selected.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LOCATION_SIZE_NO_SQM_KPI_FILTER, LOCATION_SIZE_WARNINGS_KPI_FILTER } from 'app/shared/constants/location-size-overview-kpis.constants';
import { SizeHiddenForRolesDirective } from '../../directives/size-hidden-for-roles.directive';

@Component({
    selector: 'jhi-location-size-overview-table',
    templateUrl: './location-size-overview-table.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [JhiAlertComponent, OverlayPanelModule, LocationSizeTableOverlayPanelComponent, UserFiltersComponent, MatIcon, MatSlideToggle, FormsModule, MatButton, FaIconComponent, TableModule, PrimeTemplate, MatCheckbox, ClearSelectionComponent, MultiSelectModule, SliderModule, CalendarModule, NgClass, MatTooltip, MatDivider, LocationSizeTrafficLightComponent, AsyncPipe, UpperCasePipe, DecimalPipe, DatePipe, YesNoPipe, UnitSymbolPipe, StatusPipe, RowSelectedPipe, SizeHiddenForRolesDirective]
})
export class LocationSizeOverviewTableComponent implements OnInit, OnDestroy {
    locationSizeOverviewDataService = inject(LocationSizeOverviewDataService);
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    locationSizeSpecificFiltersService = inject(LocationSizeSpecificFiltersService);
    private readonly locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    private readonly userFiltersService = inject(UserFiltersService);
    helperService = inject(HelperService);
    private readonly cdr = inject(ChangeDetectorRef);
    dialog = inject(MatDialog);
    private readonly datePipe = inject(DatePipe);
    private readonly alertService = inject(AlertService);
    private readonly accountService = inject(AccountService);
    private readonly unitConversionPipe = inject(UnitConversionPipe);
    private readonly lockService = inject(LockService);
    private readonly lockUtilsService = inject(LockUtilsService);
    private readonly router = inject(Router);

    @Input() rightPanelOpeningMode: string;
    @Input() rightPanelLocation: ILocationSizeGeneralInfo;
    @Input() unitOfMeasure: string;

    @Output() rightPanelOpened = new EventEmitter<any>();

    @ViewChild('locationsSizeTable', { static: true }) locationsSizeTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters', { static: true }) overlayPanelUserFilters: OverlayPanel;

    public selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    SIZE_WARNING_TOOLTIP = SIZE_WARNING_TOOLTIP;
    DATA_ACCURACY_STATUS = DATA_ACCURACY_STATUS;
    FILTER_TYPE = FILTER_TYPE;
    USER_ROLE_TYPES = USER_ROLE_TYPES;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols = LOCATION_SIZE_ALL_COLS;
    tableRows: ILocationSizeGeneralInfo[] = [];
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationSizeOverviewFilters;
    locationTypeOptions: IDropdownResponse[];
    regions: IDropdownResponse[];
    subregions: IDropdownResponse[];
    countryOptions: IDropdownResponse[];
    companyOptions: IDropdownResponse[];
    locationStatusOptions: IDropdownResponse[];
    dataAccuracyStatusOptions: IDropdownResponse[] = [];
    reportingActiveStatusOptions: IDropdownResponse[] = [];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    selectedPeriod: Date;
    kpiStatusList: string[] = [];
    showInactive: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '500px';
    locationFromView: ILocationSizeGeneralInfo;
    userFilters: any;
    account: User;
    isScrollable: boolean;
    screenName = 'Location Size';
    populationResponse: HttpResponse<{ dropdowns: ILocationSizeDropdowns }>;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor() {
        this.extractCurrentNavigation();
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.showInactive = false;
        this.filters = new LocationSizeOverviewFilters();
    }

    ngOnInit() {
        this.listenToPeriodChanges();
        this.listenToKpiSelection();
        this.listenToSearchChanges();
        this.listenToTableRefresh();
        this.getUserIdentity();
    }

    listenToPeriodChanges(): void {
        this.locationSizeOverviewDataService
            .getSelectedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: Date) => {
                this.locationSizeOverviewDataService.setCurrentKpiStatusList([]);
                this.selectedPeriod = resp;
                this.lazyLoad(this.lazyLoadEvent);
            });
    }

    listenToKpiSelection(): void {
        this.locationSizeOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: string[]) => {
                this.currentSearch = null;
                this.kpiStatusList = resp || [];
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToSearchChanges(): void {
        this.locationSizeOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.locationSizeOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateLocationsTable();
            });
    }

    closeDropdowns($event: any): void {
        this.closeSelectableFields(this.multiselectFilters, $event);
    }

    closeSelectableFields(queryList: QueryList<any>, event?: any): void {
        for (const field of queryList.toArray()) {
            field.close(event);
        }
    }

    getUserIdentity(): void {
        this.accountService.identity().then((account: User) => {
            this.account = account;
            this.getUserFilters();
        });
    }

    getUserFilters(): void {
        const params = {
            login: this.account.login,
            screenName: this.screenName
        };

        this.userFiltersService.getUserFilters(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.userFilters = {
                ...resp.body,
                screenName: this.screenName,
                filters: JSON.parse(resp.body.filters)
            };

            this.setGridScrollableColumns();
        });
    }

    performSaveOnUserFilters($event): void {
        this.overlayPanelUserFilters.hide();
        const updatedFilters = {
            ...this.userFilters.filters
        };

        for (const key of Object.keys(updatedFilters)) {
            const newFilter = $event.find(filter => filter.field === key);
            updatedFilters[key] = newFilter.isVisible;
        }

        const userFilters = {
            ...this.userFilters,
            login: this.account.login,
            screenName: this.screenName,
            filters: JSON.stringify(updatedFilters)
        };

        this.userFiltersService.saveUserFilters(userFilters).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: resp => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp.body.filters)
                };

                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.onSuccess();
            },
            error: () => {
                this.onError();
            }
        });
    }

    setGridScrollableColumns(): void {
        this.allCols = LOCATION_SIZE_ALL_COLS.filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.locationFromView = {
                locationId: state.location.id,
                ...state.location
            };
            this.selectedPeriod = state.period;
        }
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateLocationsTable();
    }

    getRequestParams(event?: LazyLoadEvent): any {
        const params: any = {
            size: this.getSize(event),
            ...this.getSearchQuery(),
            ...this.getTotalSqmParam(),
            ...this.getWarningsParam(),
            effectiveDate: this.getPeriod(),
        };

        this.getFilterParams(params);

        if (!this.showInactive) {
            params.specificFilters = this.locationSizeSpecificFiltersService.addSpecificFilters();
        }
        this.applyPagingAndSorting(event, params);
        return params;
    }

    private getSize(event?: LazyLoadEvent): number | undefined {
        return event ? event.rows : this.lazyLoadEvent?.rows;
    }

    private getSearchQuery(): object {
        return this.currentSearch ? { query: this.currentSearch } : {};
    }

    private getTotalSqmParam(): object {
        return this.kpiStatusList?.includes(LOCATION_SIZE_NO_SQM_KPI_FILTER) ? { totalSqm: null } : {};
    }

    private getWarningsParam(): object {
        return this.kpiStatusList?.includes(LOCATION_SIZE_WARNINGS_KPI_FILTER) ? { warnings: true } : {};
    }

    private getPeriod(): string | null {
        return this.datePipe.transform(
            this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()),
            'dd/MM/yyyy'
        );
    }

    private applyPagingAndSorting(event: LazyLoadEvent | undefined, params: any): void {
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
            if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'lastModifiedDate');
            this.firstRecord = this.locationsSizeTable.first + 1;
        }
    }

    getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }
        this.applyTextFilters(params);
        this.applyNumberFilters(params);
        this.applyMultiselectFilters(params);
        this.applyDateRangeFilters(params);
    }

    private applyTextFilters(params: any): void {
        const textFilterFields = this.allCols
            .filter(col => col.filterType === 'text')
            .map(col => col.filterField);
        for (const field of textFilterFields) {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        }
    }

    private applyNumberFilters(params: any): void {
        const numberFilterFields = this.allCols
            .filter(col => col.filterType === 'number')
            .map(col => col.filterField);
        for (const field of numberFilterFields) {
            const value = this.filters[field];
            if (value) {
                // Filters stay in SQM for the API; convert only the filter input, never display cells.
                params[field] = this.unitConversionPipe
                    .transform(value, this.unitOfMeasure, SQM_VALUE)
                    .toFixed(0);
            }
        }
    }

    /** Display value for unit-convertible columns: pick stored SQM/SQF, no conversion. */
    getUnitDisplayValue(location: ILocationSizeGeneralInfo, field: string): string {
        return formatShopSizeDisplay(
            pickLocationSizeOverviewDisplayValue(
                location as unknown as Record<string, unknown>,
                field,
                this.unitOfMeasure || SQM_VALUE,
            ),
        );
    }

    private applyMultiselectFilters(params: any): void {
        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (this.filters[field]) {
                this.getParamsFromObjectMultiselect(col, params);
            }
        }
    }

    private applyDateRangeFilters(params: any): void {
        const dateRangeFilterFields = this.allCols
            .filter(col => col.filterType === 'dateRange')
            .map(col => col.filterField);
        for (const field of dateRangeFilterFields) {
            const dates = this.filters[field];
            if (dates) {
                params[field] = dates
                    .filter((date: Date) => !!date)
                    .map((date: Date) => this.formatDate(date));
            }
        }
    }

    private formatDate(date: Date): string {
        const day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
        const month = date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1;
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        const ids = this.filters?.[field]?.map(val => val?.id ?? val?.code ?? val);

        if (this.filters?.[field]?.length) {
            switch(field) {
                case 'locationStatus':
                    params.locationStatuses = this.filters.locationStatus.map(val => val?.name);
                    return;
                case 'locationType':
                    params.locationTypes = this.filters.locationType.map(val => val?.name);
                    return;
                case 'dataAccuracyStatus':
                    params.dataAccuracyStatuses = this.filters.dataAccuracyStatus.map(val => val?.name);
                    return;
                case 'reportingActiveStatus':
                    params.reportingActiveStatuses = this.filters.reportingActiveStatus.map(val => val?.name);
                    return;
            }
        }
        if (ids?.length) {
            params[`${field}Ids`] = ids;
        }
    }

    hasEmptyFilters(): boolean {
        const emptyFilters = new LocationSizeOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.locationsSizeTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.locationSizeOverviewDataService.setTableRowsRefresh('refreshFromToggle');
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                period: this.datePipe.transform(this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()), 'dd/MM/yyyy'),
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...(this.kpiStatusList?.includes(LOCATION_SIZE_NO_SQM_KPI_FILTER) ? { totalSqm: null } : {}),
                ...(this.kpiStatusList?.includes(LOCATION_SIZE_WARNINGS_KPI_FILTER) ? { warnings: true } : {}),
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
            showInactive: this.showInactive
        };
        this.getFilterParams(tableData.exportParams);
        this.locationSizeOverviewDataService.setExportDataSubject(tableData);
    }

    populateLocationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationSizeOverviewService
            .filterLocations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    for(const row of resp.body['locations'].content) {
                        row.determinedClass = this.getClassByDataAccuracyStatus(row);
                    }
                    this.tableRows = resp.body['locations'].content.map(el => {
                        el.id = el.locationId;
                        return el;
                    });
                    this.totalRecords = resp.body['locations']['totalElements'];
                    this.firstRecord = this.locationsSizeTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.emitTableData();
                    this.locationSizeOverviewDataService.setCloseRightPanel();
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                    if (this.locationFromView) {
                        this.selectLocation(this.locationFromView, RIGHT_PANEL_OPENING_MODS.VIEW);
                        delete this.locationFromView;
                    }
                },
                error: () => {this.loading$.next(false);}
        });
    }

    onError(): void {
        this.alertService.error('Filters could not pe updated.');
    }

    onSuccess(): void {
        this.alertService.success('Filters have been successfully saved!');
    }

    mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

       for (const column of multiselectColumns) {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            this.mapObjectMultiselectFilters(column, responseValues);
        };
    }

    mapObjectMultiselectFilters(column: IGridColumn, responseValues: IDropdownResponse[]): void {
        const values: IDropdownResponse[] = responseValues || [];
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => values.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = values;
        }
    }

    getMultiselectValuesByColumnField(field: string, resp: any): IDropdownResponse[] {
        switch (field) {
            case 'dataAccuracyStatus':
                return this.mapConstantValuesToDropdown(getValuesFromConstant(DATA_ACCURACY_STATUS));
            case 'locationType':
                return resp?.body?.dropdowns?.locationTypes || [];
            case 'locationStatus':
                return resp?.body?.dropdowns?.locationStatuses || [];
            case 'region':
                return resp?.body?.dropdowns?.regions || [];
            case 'subregion':
                return resp?.body?.dropdowns?.subregions || [];
            case 'country':
                return resp?.body?.dropdowns?.countries || [];
            case 'company':
                return resp?.body?.dropdowns?.companies || [];
            case 'reportingActiveStatus':
                return resp?.body?.dropdowns?.reportingActiveStatuses || [];
        }
        return [];
    }

    private mapConstantValuesToDropdown(values: string[]): IDropdownResponse[] {
        return values?.map((value: string) => ({ id: value, code: value, name: value })) || [];
    }

    getClassByDataAccuracyStatus(gridRow: ILocationSizeGeneralInfo): string {
        const status = gridRow.dataAccuracyStatus = gridRow.dataAccuracyStatus || DATA_ACCURACY_STATUS.UNVERIFIED;
        switch (status) {
            case DATA_ACCURACY_STATUS.UNVERIFIED:
                return 'unverified';
            case DATA_ACCURACY_STATUS.ESTIMATED:
                return 'estimated';
            case DATA_ACCURACY_STATUS.VERIFIED:
                return 'verified';
            default:
                return '';
        }
    }

    rowTrackById = (index: number, item: any) => item?.locationId ?? item?.id;

    clearFilters(): void {
        this.filters = new LocationSizeOverviewFilters();
        this.locationsSizeTable?.reset();
        this.clearColumnFilters();
    }

    clearColumnFilters(): void {
        if (!this.multiselectFilters) {
            return;
        }
        for (const filter of this.multiselectFilters) {
            filter.value = [];
        }
    }

    isEditDisabled(): boolean {
        return this.isSelectedPeriodInThePast() || this.isSelectedPeriodMoreThanAYearInAdvance();
    }

    isSelectedPeriodInThePast(): boolean {
        const selectedPeriod = moment(this.selectedPeriod).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());

        resetTime(currentPeriod);
        resetTime(selectedPeriod);

        return selectedPeriod < currentPeriod;
    }

    isSelectedPeriodMoreThanAYearInAdvance(): boolean {
        const selectedPeriod = moment(this.selectedPeriod).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());
        resetTime(currentPeriod);
        resetTime(selectedPeriod);
        currentPeriod.setFullYear(currentPeriod.getFullYear() + 1);
        return selectedPeriod > currentPeriod;
    }

    getEditTooltip(): string {
        if (this.isSelectedPeriodInThePast()) {
            return 'Editing in the past is not allowed';
        } else if (this.isSelectedPeriodMoreThanAYearInAdvance()) {
            return 'Editing more than a year in advance is not allowed.';
        }
        return 'Edit Location Size';
    }

    selectLocation(location: ILocationSizeGeneralInfo, openingMode: string): void {
        if (this.isEditDisabled() && openingMode === RIGHT_PANEL_OPENING_MODS.EDIT) {
            let message: string;
            if (this.isSelectedPeriodInThePast()) {
                message = 'Editing in the past is not allowed';
            } else if (this.isSelectedPeriodMoreThanAYearInAdvance()) {
                message = 'Editing more than a year in advance is not allowed.';
            }
            this.triggerSnackBar(message);
            return;
        }

        if (this.isRightPanelInEditMode()) {
            this.closeRightPanel().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                if (resp) {
                    this.deactivatePreviousInitializeNext(openingMode, location);
                }
            });
        } else {
            this.initializePanel(openingMode, location);
        }
    }

    triggerSnackBar(message: string) {
        this.helperService.triggerSnackBar(message, 5, 'dismissable');
    }

    initializePanel(openingMode: string, location: ILocationSizeGeneralInfo): void {
        this.rightPanelOpeningMode = openingMode;
        if (this.isRightPanelInEditMode() && !!location.sizeId) {
            const params: IActivateLockParams = {
                resourceId: location.sizeId,
                resourceType: RESOURCE_TYPE.LOCATION_SIZE
            };
            this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: () => {
                    this.openRightPanel(location, openingMode);
                },
                error: (err) => {
                    if (err?.status === 400) {
                        const errorMessage = err?.error?.message;
                        this.lockUtilsService.displayLockMessage(errorMessage);
                        this.rightPanelOpeningMode = null;
                    }
                }
            });

        } else {
            this.openRightPanel(location, openingMode);
        }
    }

    isRightPanelInEditMode(): boolean {
        return this.rightPanelOpeningMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    }

    deactivatePreviousInitializeNext(openingMode: string, location: ILocationSizeGeneralInfo): void {
        const params: IDeactivateLockParams = {
            resourceType: RESOURCE_TYPE.LOCATION_SIZE
        };
        this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.initializePanel(openingMode, location);
        });
    }

    openRightPanel(location: ILocationSizeGeneralInfo, openingMode: string): void {
        const panelData = {
            location,
            openingMode,
            period: this.selectedPeriod || getFirstDayOfMonth(new Date())
        };
        this.rightPanelOpened.emit(panelData);
    }

    closeRightPanel(): Observable<boolean> {
        blurActiveElement();
        return this.dialog
            .open(DiscardChangesDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed();
    }

    ngOnDestroy(): void {
        this.selectionService.clearSelections();
    }
}
