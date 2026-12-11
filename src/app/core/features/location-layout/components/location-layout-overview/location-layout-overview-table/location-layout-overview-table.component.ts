import {
    AfterContentChecked,
    AfterViewChecked,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    EnvironmentInjector,
    HostListener,
    inject,
    OnDestroy,
    OnInit,
    QueryList,
    ViewChild,
    ViewChildren,
    ViewContainerRef
} from '@angular/core';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { ICompany } from 'app/shared/models/company.model';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';

import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { LOCATION_LAYOUT_ALL_COLUMNS } from 'app/shared/constants/location-layout-overview-table.constants';
import { ILocationLayoutGeneralInfo } from 'app/core/features/location-layout/models/location-layout-general-info.model';
import {
    getValuesFromConstant,
    ILocationOverviewFilters,
    LocationOverviewFilters
} from 'app/shared/models/location-overview-filters.model';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { Router, RouterLink } from '@angular/router';
import { ICluster } from 'app/shared/models/cluster.model';
import { IDivision } from 'app/shared/models/division.model';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LOCATION_TYPES } from 'app/shared/constants/location-management-form.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { User } from 'app/shared/models/user.model';
import { AccountService } from 'app/core/services/account.service';
import { AlertService } from 'app/core/services/alert.service';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import { LocationLayoutSpecificFiltersService } from '../location-layout-specific-filters.service';
import { LAYOUT_STATUS, extractCustomErrorMessageFromBlob } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { ShareLayoutDialogComponent } from './share-layout-dialog/share-layout-dialog.component';
import { BYTES, MEGA_BYTES } from 'app/core/features/location-layout/constants/file-size.constants';
import { LocationLayoutUtilsService } from '../../../services/location-layout-utils.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpLocationCustomError } from 'app/core/features/location-layout/models/http-location-custom-error.model';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view/location-layout-edit-view-data.service';
import { HelperService } from 'app/core/services/helper.service';
import { MatDialog } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { LocationLayoutPermissionsService } from '../../../services/location-layout-permissions.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { LocationLayoutTableOverlayPanelComponent } from './location-layout-table-overlay-panel/location-layout-table-overlay-panel.component';
import { UserFiltersComponent } from '../../../../../../shared/components/user-filters/user-filters.component';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { ClearSelectionComponent } from '../../../../../../shared/components/clear-selection/clear-selection.component';
import { SliderModule } from 'primeng/slider';
import { CalendarModule } from 'primeng/calendar';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { AsyncPipe, UpperCasePipe, DatePipe } from '@angular/common';
import { YesNoPipe } from '../../../../../../shared/pipes/yes-no.pipe';
import { StatusPipe } from '../../../../../../shared/pipes/status.pipe';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';
import { NoLayoutsSelectedPipe } from 'app/core/features/location-layout/pipes/no-layouts-selected.pipe';
import { HasLayoutApprovalAccessPipe } from 'app/core/features/location-layout/pipes/has-layout-approval-access.pipe';
import { isLayoutSelectionDisabled, IsLayoutSelectionDisabledPipe } from 'app/core/features/location-layout/pipes/is-layout-selection-disabled.pipe';
import { NoAvailableLayoutSelectionsPipe } from 'app/core/features/location-layout/pipes/no-available-layout-selections.pipe';
import { WARNINGS_KPI_FILTER } from 'app/shared/constants/location-management-overview-kpis-constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { UpdateStatusParams } from '../../../constants/UpdateStatusParams';

@Component({
    selector: 'jhi-location-layout-overview-table',
    templateUrl: './location-layout-overview-table.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [JhiAlertComponent, OverlayPanelModule, LocationLayoutTableOverlayPanelComponent, UserFiltersComponent, MatIcon, MatSlideToggle, FormsModule, MatButton, FaIconComponent, TableModule, PrimeTemplate, MatCheckbox, ClearSelectionComponent, MultiSelectModule, SliderModule, CalendarModule, RouterLink, MatTooltip, MatDivider, AsyncPipe, UpperCasePipe, DatePipe, YesNoPipe, StatusPipe, RowSelectedPipe, FileSizeConversionPipe, NoLayoutsSelectedPipe, HasLayoutApprovalAccessPipe, IsLayoutSelectionDisabledPipe, NoAvailableLayoutSelectionsPipe]
})
export class LocationLayoutOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked, OnDestroy {
    private readonly cdr = inject(ChangeDetectorRef);
    helperService = inject(HelperService);
    private readonly locationLayoutOverviewService = inject(LocationLayoutOverviewService);
    private readonly locationLayoutOverviewDataService = inject(LocationLayoutOverviewDataService);
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);
    private readonly overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationLayoutSpecificFiltersService = inject(LocationLayoutSpecificFiltersService);
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly locationLayoutUtilsService = inject(LocationLayoutUtilsService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly userFiltersService = inject(UserFiltersService);
    private readonly locationFormService = inject(LocationFormService);
    private readonly alertService = inject(AlertService);
    private readonly accountService = inject(AccountService);
    private readonly dialog = inject(MatDialog);
    private readonly router = inject(Router);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @ViewChild('locationLayoutsTable') locationLayoutsTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;
    FILTER_TYPE = FILTER_TYPE;

    isLocationLayoutMember: boolean;

    rowsPerPage: number;
    totalRecords: number;
    totalSelectableRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols: IGridColumn[] = [];
    tableRows: ILocationLayoutGeneralInfo[] = [];
    gridFrozenWidth;
    showInactive: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationOverviewFilters;
    locationTypeOptions: any[];
    approvalStatuses: string[];
    cads: string[];
    fileTypes: string[];
    layoutStatuses: string[];
    layoutYns: string[];
    regions: IRegion[];
    subregions: IRegion[];
    clusterOptions: ICluster[];
    divisionOptions: IDivision[];
    countryOptions: ICountry[];
    companyOptions: ICompany[];
    locationStatusOptions: string[];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    kpiStatusList: string[];
    warnings: boolean;

    lazyLoadEvent: LazyLoadEvent;
    userFilters: IUserFilters;
    account: User;
    isScrollable: boolean;
    screenName = 'Location Layout Overview';
    populationResponse: HttpResponse<any>;

    selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    get selectableRows() {
        return this.tableRows?.filter(row => !isLayoutSelectionDisabled(row));
    }

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.showInactive = false;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.checkIfUserIsLocationLayoutMember();
        this.listenToTableRefresh();
        this.listenToSearchChanges();
        this.listenToScrollableBodyEvents();
        this.getUserIdentity();
        this.filters = new LocationOverviewFilters();
    }

    private checkIfUserIsLocationLayoutMember(): void {
        const mostPermissiveRole = this.locationLayoutPermissionsService.getMostPermissiveRoleAvailable()?.value;
        this.isLocationLayoutMember =
            mostPermissiveRole === USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER ||
            mostPermissiveRole === USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR;
    }

    private listenToScrollableBodyEvents(): void {
        setTimeout(() => {
            const tableBodies = document.getElementsByClassName('ui-table-scrollable-body');
            const scrollableBody = tableBodies[1];
            if (!scrollableBody) {
                return;
            }
            scrollableBody.addEventListener('scroll', event => {
                this.closeDropdowns(event);
            });
        });
    }

    private closeDropdowns($event: any): void {
        this.locationFormService.closeSelectableFields(this.multiselectFilters, $event);
    }

    private getUserIdentity(): void {
        this.accountService.identity().then((account: User) => {
            this.account = account;
            this.getUserFilters();
        });
    }

    private getUserFilters(): void {
        const params = {
            login: this.account.login,
            screenName: this.screenName
        };

        this.userFiltersService
            .getUserFilters(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.userFilters = {
                    ...resp.body,
                    screenName: this.screenName,
                    filters: resp?.body?.filters ? JSON.parse(resp.body.filters) : {}
                };

                this.setGridScrollableColumns();
            });
    }

    saveUserFilters($event): void {
        this.overlayPanelUserFilters.hide();
        const filters: Object = this.userFilters.filters;
        const newFilters = { ...filters };
        for (const key of Object.keys(newFilters)) {
            const newFilter = $event.find(filter => filter.field === key);
            newFilters[key] = !!newFilter.isVisible;
        };

        const userFilters = {
            ...this.userFilters,
            login: this.account.login,
            screenName: this.screenName,
            filters: JSON.stringify(newFilters)
        };

        this.userFiltersService
            .saveUserFilters(userFilters)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.userFilters = {
                        ...resp.body,
                        filters: JSON.parse(resp.body.filters)
                    };

                    this.setGridScrollableColumns();
                    this.mapMultiselectFilters(this.populationResponse);
                    this.onSuccess();
                },
                error: (err) => {
                    this.onError();
                }
            });
    }

    setGridScrollableColumns(): void {
        this.allCols = [...LOCATION_LAYOUT_ALL_COLUMNS].filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    onError(): void {
        this.alertService.error('Filters could not be updated.');
    }

    onSuccess(): void {
        this.alertService.success('Filters have been successfully saved!');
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
        this.populateLocationLayoutsTable();
    }

    listenToSearchChanges(): void {
        this.locationLayoutOverviewDataService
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

    listenToTableRefresh(): void {
        this.locationLayoutOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateLocationLayoutsTable();
            });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };

        this.getFilterParams(params);
        if (!this.showInactive) {
            params.specificFilters = this.locationLayoutSpecificFiltersService.addSpecificFilters();
        }
        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = this.isSearchFilter ? 0 : event.first / event.rows;
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'createdDate');
            this.isSearchFilter = false;
        } else {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'createdDate');
            this.firstRecord = this.locationLayoutsTable.first + 1;
        }

        return params;
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols
            .filter(col => col.filterType === 'text')
            .map(col => col.filterField);
        for (const field of textFilterFields) {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        };

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiselectFilterFields) {
            const field = col.filterField;
            if (this.filters[field]) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        };

        const dateRangeFilterFields = this.allCols
            .filter(col => col.filterType === 'dateRange')
            .map(col => col.filterField);
        for (const field of dateRangeFilterFields) {
            if (this.filters[field]) {
                params[field] = this.filters[field]
                    .filter((date: Date) => !!date)
                    .map((date: Date) => {
                        const [day, month, year] = [
                            date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                            date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                            date.getFullYear()
                        ];
                        return [day, month, year].join('/');
                    });
            }
        };
    }

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'locationType':
                params.locationTypes = this.filters.locationType.map(locationObject => locationObject.id ?? locationObject.name);
                break;
            case 'locationStatus':
                params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.id ?? locationObject.name);
                break;
            case 'fileTypes':
                params.fileTypes = this.filters.fileTypes.map(fileType => fileType.id ?? fileType.name);
                break;
            default:
                params[field] = this.filters[field].map(fieldObject => fieldObject.id ?? fieldObject.name);
                break;
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.locationLayoutsTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.locationLayoutOverviewDataService.setTableRowsRefresh('refreshFromToggle');
    }

    performFilterSearch($event, col, filterType): void {
        this.locationLayoutsTable.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(requestParams.specificFilters ? { specificFilters: requestParams.specificFilters } : {}),
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ids: this.selectionService.selectedIds || []
            },
            gridHasRows: this.tableRows && !!this.tableRows.length
        };
        this.getFilterParams(tableData.exportParams);
        this.locationLayoutOverviewDataService.setTableData(tableData);
    }

    private populateLocationLayoutsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationLayoutOverviewService
            .filterLocations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['locationLayouts'].content.map(row => this.setLabelOnAllFields(row)).map(el => {
                            el.id = el.locationId;
                            return el;
                        });
                        this.totalRecords = resp.body['locationLayouts']['totalElements'];
                        this.firstRecord = this.locationLayoutsTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.populationResponse = resp;
                        this.totalSelectableRecords = resp.body['numberOfSelectableLocationLayouts'];
                        this.mapMultiselectFilters(this.populationResponse);
                        this.selectionService.checkAllSelectedOnPage(this.selectableRows, 'locationLayoutId');
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => { this.loading$.next(false); }
                }
            );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = LOCATION_LAYOUT_ALL_COLUMNS
            .filter(col => col.filterType === 'multiselect');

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
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            this[column.filterOptions] = responseValues.map((value: any, index: number) => {
                if (typeof value === 'object' && value !== null) {
                    return { id: value.id ?? value.code ?? index, name: value.name ?? value.label ?? value.value ?? '' };
                }
                return { id: value ?? index, name: value };
            });
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        const options = this.getFieldOptions(field, resp);
        return options || [];
    }

    private getFieldOptions(field: string, resp: any): any[] | null {
        const fieldToOptionsMap = {
            'locationType': getValuesFromConstant(LOCATION_TYPES),
            'region': resp.body.regionOptions,
            'subregion': resp.body.subregionOptions,
            'cluster': resp.body.companyOptions,
            'division': resp.body.companyOptions,
            'country': resp.body.countryOptions,
            'company': resp.body.companyOptions,
            'layoutYN': resp.body.layoutYnOptions,
            'fileType': resp.body.fileTypeOptions,
            'versionLayoutStatus': resp.body.layoutStatusOptions,
            'cad': resp.body.cadOptions,
            'approvalStatus': resp.body.approvalStatusOptions,
            'locationStatus': resp.body.locationStatusOptions,
        };

        return fieldToOptionsMap[field] || null;
    }

    private setLabelOnAllFields(gridRow: ILocationLayoutGeneralInfo): ILocationLayoutGeneralInfo {
        return {
            ...gridRow,
            company: { ...gridRow.company, label: this.helperService.setLabelOnEntity(gridRow.company, ['code', 'name']) },
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
            division: { ...gridRow.division, label: this.helperService.setLabelOnEntity(gridRow.division, ['code', 'name']) },
            region: {
                ...gridRow.region,
                label: this.helperService.setLabelOnEntity(gridRow.region, ['code', 'name'])
            },
            subregion: {
                ...gridRow.subregion,
                label: this.helperService.setLabelOnEntity(gridRow.subregion, ['code', 'name'])
            },
            cluster: { ...gridRow.cluster, label: this.helperService.setLabelOnEntity(gridRow.cluster, ['code', 'name']) },
            operation: { ...gridRow.operation, label: this.helperService.setLabelOnEntity(gridRow.operation, ['code', 'name']) },
            airport: { ...gridRow.airport, label: this.helperService.setLabelOnEntity(gridRow.airport, ['iata', 'name']) },
            terminal: { ...gridRow.terminal, label: this.helperService.setLabelOnEntity(gridRow.terminal, ['code', 'name']) },
            city: { ...gridRow.city, label: this.helperService.setLabelOnEntity(gridRow.city, ['name']) },
            branch: { ...gridRow.branch, label: this.helperService.setLabelOnEntity(gridRow.branch, ['code', 'name']) },
            backOffice: { ...gridRow.backOffice, label: this.helperService.setLabelOnEntity(gridRow.backOffice, ['codeSmall', 'name']) },
            localSellingCurrency: {
                ...gridRow.localSellingCurrency,
                label: this.helperService.setLabelOnEntity(gridRow.localSellingCurrency, ['code', 'description'])
            },
            localReportingCurrency: {
                ...gridRow.localReportingCurrency,
                label: this.helperService.setLabelOnEntity(gridRow.localReportingCurrency, ['code', 'description'])
            }
        };
    }

    rowTrackById = (index: number, item: any) => {
        return item.locationLayoutId;
    };

    showWarning(location: ILocationLayoutGeneralInfo): boolean {
        const spaceType = typeof location.totalCommercialSpace;
        const totalSqmType = typeof location.totalSqm;
        return (
            (location.totalCommercialSpace && totalSqmType !== 'number') ||
            (spaceType === 'number' && totalSqmType === 'number' && location.totalSqm !== location.totalCommercialSpace)
        );
    }

    clearFilters(): void {
        this.filters = new LocationOverviewFilters();
        this.locationLayoutsTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = null;
        };
    }

    downloadLayoutPackage(): void {
        const params = {
            ids: this.selectionService.selectedIds
        };

        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);

        this.locationLayoutOverviewService
            .downloadPackage(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.locationLayoutUtilsService.downloadPackage(resp);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                },
                error: (err: HttpErrorResponse) => {
                    extractCustomErrorMessageFromBlob(err).then((customErrorMessage: HttpLocationCustomError) => {
                        this.locationLayoutUtilsService.onErrorDownloadPackage(customErrorMessage);
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    }).catch(() => {
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    });
                }
            });
    }

    shareLayoutPackage(): void {
        const body = {
            ids: this.selectionService.selectedIds,
            isPackageLevel: true
        };

        blurActiveElement();
        this.locationLayoutEditViewDataService.dialogRef = this.dialog.open(ShareLayoutDialogComponent, {
            data: body,
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        });

        this.locationLayoutEditViewDataService.dialogRef
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => (this.locationLayoutEditViewDataService.dialogRef = null));
    }

    approve(): void {
        const params: UpdateStatusParams = {
            newStatus: LAYOUT_STATUS.APPROVED,
            layoutIds: this.selectionService.selectedIds || []
        };

        this.locationLayoutOverviewService
            .updateStatus(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.populateLocationLayoutsTable();
                    this.alertService.success('Selected layout(s) have been successfully approved!');
                },
                error: (err) => {
                    this.alertService.error(err.error?.message || 'Selected layout(s) could not be approved.');
                }
            });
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
        const locationModuleKeyWords: string[] = ['locationsLayout'];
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
        setTimeout(() => {
            const allColumns = LOCATION_LAYOUT_ALL_COLUMNS;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'location');
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.locationLayoutsTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.locationLayoutsTable, this.requestParams);
    }

    private updateKpiFromSessionStorage(): void {
        if (this.requestParams.warnings) {
            setTimeout(() => {
                this.requestParams.preventDeletingFilters = true;
                this.locationLayoutOverviewDataService.setCurrentSearch(this.requestParams.query || null);
                this.locationLayoutOverviewDataService.setCurrentKpiStatusList([WARNINGS_KPI_FILTER]);
            });
        }
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy(): void {
        this.selectionService.clearSelections();
    }
}
