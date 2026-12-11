import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import {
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
    ViewChildren
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';
import { ICluster } from 'app/shared/models/cluster.model';
import { ICompanyOverviewTableRow } from 'app/core/features/company-management/models/company-general-info.model';
import {
    CompanyOverviewFilters,
    getValuesFromConstant,
    ICompanyOverviewFilters
} from 'app/shared/models/company-overview-filters.model';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { COMPANY_CANNOT_EDIT, COMPANY_STATUS } from 'app/shared/constants/company-management-general.constants';
import {
    CompanyManagementPermissionsService
} from 'app/core/features/company-management/services/company-management-permissions.service';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { ICountry } from 'app/shared/models/country.model';
import { IDivision } from 'app/shared/models/division.model';
import { HelperService } from 'app/core/services/helper.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { CompanyManagementOverviewDataService } from '../../../services/company-management-overview-data.service';
import {
    DRAFT_REQUESTS_KPI,
    APPROVED_REQUESTS_KPI
} from 'app/core/features/company-management/costants/company-management-overview-kpis-constants';
import {
    CompanyManagementOverviewLocationsDialogComponent
} from '../company-management-overview-locations-dialog/company-management-overview-locations-dialog.component';
import { CompanyManagementOverviewService } from '../../../services/company-management-overview.service';
import { COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS } from 'app/core/features/company-management/costants/company-management-overview-table.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { ClearSelectionComponent } from '../../../../../../shared/components/clear-selection/clear-selection.component';
import { SliderModule } from 'primeng/slider';
import { CalendarModule } from 'primeng/calendar';
import { MatTooltip } from '@angular/material/tooltip';
import { NgClass, AsyncPipe, UpperCasePipe, TitleCasePipe, DatePipe } from '@angular/common';
import { MatDivider } from '@angular/material/divider';
import { StatusPipe } from '../../../../../../shared/pipes/status.pipe';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { LocationStatusPipe } from '../../../../../../shared/pipes/location-status.pipe';
import { DisableCompanyEditPipe } from 'app/core/features/company-management/pipes/company-management-edit-disable.pipe';
import { IsCompanyActivePipe } from 'app/core/features/company-management/pipes/is-company-active.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { CompanyHiddenForRolesDirective } from '../../../directives/company-hidden-for-roles.directive';

@Component({
    selector: 'jhi-company-management-overview-table',
    templateUrl: './company-management-overview-table.component.html',
    styleUrls: ['../../../company-management.scss'],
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
        SliderModule,
        CalendarModule,
        MatTooltip,
        NgClass,
        RouterLink,
        MatDivider,
        AsyncPipe,
        UpperCasePipe,
        TitleCasePipe,
        DatePipe,
        StatusPipe,
        RowSelectedPipe,
        LocationStatusPipe,
        DisableCompanyEditPipe,
        IsCompanyActivePipe,
        CompanyHiddenForRolesDirective
    ]
})
export class CompanyManagementOverviewTableComponent implements OnInit, AfterViewChecked, OnDestroy {
    private readonly cdr = inject(ChangeDetectorRef);
    helperService = inject(HelperService);
    private readonly dialog = inject(MatDialog);
    private readonly companyManagementOverviewService = inject(CompanyManagementOverviewService);
    private readonly companyManagementOverviewDataService = inject(CompanyManagementOverviewDataService);
    private readonly overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);
    private readonly companyFormService = inject(CompanyFormService);
    private readonly router = inject(Router);

    @ViewChild('tableCompanies', { static: true }) companiesTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;

    public selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    USER_NOT_ALLOWED_MESSAGE = 'You do not have permission to access this page.';
    USER_ROLE_TYPES = USER_ROLE_TYPES;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols: IGridColumn[] = [];
    tableRows: ICompanyOverviewTableRow[] = [];
    dialogWidth = '800px';
    filters: ICompanyOverviewFilters;
    regionOptions: any[];
    subregionOptions: any[];
    companyTypeOptions: any[];
    clusterOptions: ICluster[];
    divisionOptions: IDivision[];
    countryOptions: ICountry[];
    requestStatusOptions: string[];
    entityStatusOptions: string[];
    companyStatusOptions: string[];
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;
    kpiStatusList: string[];

    lazyLoadEvent: LazyLoadEvent;
    COMPANY_CANNOT_EDIT = COMPANY_CANNOT_EDIT;
    FILTER_TYPE = FILTER_TYPE;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS);
    }

    private setTableColumns() {
        this.allCols = COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS.filter(
            col => !col.visibleIf || col.visibleIf.every(condition => !!this[condition]()),
        );
    }

    private closeDropdowns($event: any): void {
        this.companyFormService.closeSelectableFields(this.multiselectFilters, $event);
    }

    ngOnInit() {
        this.setTableColumns();
        this.listenToSearchChanges();
        this.listenToKpiSelection();
        this.filters = new CompanyOverviewFilters();
    }


    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent) {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateCompaniesTable();
    }

    listenToSearchChanges(): void {
        this.companyManagementOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToKpiSelection(): void {
        this.companyManagementOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(statusList => {
                this.kpiStatusList = statusList;
                this.currentSearch = null;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    getMaxWidth(col: IGridColumn): string {
        return col.columnSize ? `${col.columnSize - 20}px` : '40px';
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.kpiStatusList ? this.getKpiStatusList() : {}),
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
            this.firstRecord = this.companiesTable.first + 1;
        }

        return params;
    }

    private getKpiStatusList(): any {
        return { requestStatuses: this.kpiStatusList };
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) return;
        this.applyTextFilters(params);
        this.applyMultiselectFilters(params);
        this.applyRangeFilters(params);
        this.applyDateRangeFilters(params);
    }

    private applyTextFilters(params: any): void {
        const textCols = this.allCols.filter(col => col.filterType === 'text');
        for (const col of textCols) {
            const field = col.filterField;
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        }
    }

    private applyMultiselectFilters(params: any): void {
        const multiCols = this.allCols.filter(col => col.filterType === 'multiselect');
        for (const col of multiCols) {
            const field = col.filterField;
            const filterValue = this.filters[field];
            if (Array.isArray(filterValue) && filterValue.length) {
                if (col.isObject) {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        }
    }

    private applyRangeFilters(params: any): void {
        const rangeCols = this.allCols.filter(col => col.filterType === 'range');
        for (const col of rangeCols) {
            const field = col.filterField;
            if (this.filters[field]) {
                params[field] = this.filters[field];
            } else {
                this.filters[field] = [0, 100];
            }
        }
    }

    private applyDateRangeFilters(params: any): void {
        const dateCols = this.allCols.filter(col => col.filterType === 'dateRange');
        for (const col of dateCols) {
            const field = col.filterField;
            const value = this.filters[field];
            if (value) {
                params[field] = value
                    .filter((date: Date) => !!date)
                    .map((date: Date) => this.formatDate(date));
            }
        }
    }

    private formatDate(date: Date): string {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'companyTypes':
                params.companyTypes = this.filters.companyTypes.map(companyTypeObject => companyTypeObject.label);
                break;
            case 'requestStatuses':
                if (!!this.filters.requestStatuses && !!this.filters.requestStatuses.length) {
                    params.requestStatuses = this.filters.requestStatuses.map(statusObject => statusObject.label);
                }
                break;
            case 'entityStatuses':
                params.entityStatuses = this.filters.entityStatuses.map(statusObject => statusObject.label);
                break;
            case 'companyStatuses':
                params.companyStatuses = this.filters.companyStatuses.map(statusObject => statusObject.label);
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new CompanyOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }


    performFilterSearch($event, col, filterType): void {
        this.companiesTable.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...(this.kpiStatusList ? this.getKpiStatusList() : []),
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.companyManagementOverviewDataService.setTableData(tableData);
    }

    private populateCompaniesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.companyManagementOverviewService
            .filterCompanies(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['companies'].content;
                        this.totalRecords = resp.body['companies']['totalElements'];
                        this.setGridCols();
                        this.firstRecord = this.companiesTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.selectionService.checkAllSelectedOnPage(this.tableRows);
                        this.loading$.next(false);
                        this.mapMultiselectFilters(resp);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => { this.loading$.next(false); }
                }
            );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

        for (const column of multiselectColumns) {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.isObject) {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        };
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any) {
        switch (field) {
            case 'companyType':
                return resp.body.companyTypes;
            case 'regionFull':
                return resp.body.regions;
            case 'subregionFull':
                return resp.body.subregions;
            case 'clusterFull':
                return resp.body.clusters;
            case 'divisionFull':
                return resp.body.divisions;
            case 'countryFull':
                return resp.body.countries;
            case 'requestStatus':
                return this.getRequestStatusValuesByKpi();
            case 'entityStatus':
                return resp.body.entityStatuses;
            case 'companyStatus':
                return resp.body.companyStatuses;
            case 'businessUnitFull':
                return resp.body.businessUnits;
        }
        return null;
    }

    getRequestStatusValuesByKpi() {
        switch (this.kpiStatusList) {
            case APPROVED_REQUESTS_KPI:
                return getValuesFromConstant(COMPANY_STATUS, [COMPANY_STATUS.DRAFT]);
            case DRAFT_REQUESTS_KPI:
                return getValuesFromConstant(COMPANY_STATUS, [COMPANY_STATUS.SUBMITTED]);
            default:
                return getValuesFromConstant(COMPANY_STATUS);
        }
    }

    getLocationsByCompanyAndStatus(company: ICompanyOverviewTableRow, requestStatus: string): void {
        this.companyManagementOverviewService
            .getLocationsByCompanyAndStatus({
                companyId: company.id,
                companyCode: company.companyCode,
                status: this.mapRequestStatus(requestStatus),
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp: HttpResponse<ILocationGeneralInfo[]>) => {
                    this.openLocationsPopUp(company, resp.body);
                },
                error: (error: HttpErrorResponse) => {
                    switch (error.status) {
                        case 400:
                            this.triggerSnackBar(error);
                            break;
                        case 403:
                            this.helperService.triggerSnackBar(this.USER_NOT_ALLOWED_MESSAGE, 5, 'dismissable');
                            break;
                    }
                }
            });
    }

    triggerSnackBar(error: HttpErrorResponse) {
        this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
    }

    mapRequestStatus(requestStatus: string): string {
        switch (requestStatus) {
            case 'allLocations':
                return '';
            case 'submittedLocations':
                return REQUEST_STATUS.SUBMITTED;
            case 'openLocations':
                return LOCATION_STATUS.OPEN.toUpperCase();
            case 'plannedLocations':
                return LOCATION_STATUS.PLANNED.toUpperCase();
            case 'closedLocations':
                return LOCATION_STATUS.CLOSED.toUpperCase();
        }
        return null;
    }

    openLocationsPopUp(company: ICompanyOverviewTableRow, locations: ILocationGeneralInfo[]): void {
        this.dialog.open(CompanyManagementOverviewLocationsDialogComponent, {
            data: { company, locations },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
    }

    rowTrackById = (index: number, item: any) => item.id;

    clearFilters(): void {
        this.filters = new CompanyOverviewFilters();
        this.companiesTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = null;
            filter.updateModel(null, null);
        };
    }

    private setGridCols(): void {
        const mostPermissiveRole = this.companyManagementPermissionsService?.getMostPermissiveRoleAvailable()?.value;
        this.allCols = COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS.filter(col => !this.isHiddenByRole(col, mostPermissiveRole));
    }

    private isHiddenByRole(col: IGridColumn, role: string): boolean {
        return col?.hiddenFor ? col?.hiddenFor?.includes(role) : false;
    }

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
        const companyModuleKeyWords: string[] = ['companies'];
        const navigatesInCompanyModule: boolean = companyModuleKeyWords.some(word => this.router.url.includes(word));

        const companyPagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInCompanyPage: boolean = companyPagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInCompanyModule || !navigatesInCompanyPage) {
            return;
        }
        let updatedRequestParams = this.requestParams;
        if (!this.lazyLoadEvent?.sortField) {
            const filteredSortParams = this.requestParams?.sort?.filter(sort => !sort?.startsWith('lastModifiedDate'));
            updatedRequestParams = { ...this.requestParams, sort: filteredSortParams };
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(updatedRequestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        const allColumns = this.allCols;
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'company');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.companiesTable, this.requestParams);
        if (!this.requestParams?.sort?.length) {
            this.requestParams.sort = this.helperService.sort(this.lazyLoadEvent.sortField, -1, 'lastModifiedDate');
        }
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.companiesTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
        this.selectionService.clearSelections();
    }
}
