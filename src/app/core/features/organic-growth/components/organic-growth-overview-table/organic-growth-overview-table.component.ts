import {
  AfterContentChecked,
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  DestroyRef,
    EnvironmentInjector,
  EventEmitter,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
    ViewChildren,
    ViewContainerRef
} from '@angular/core';
import {CONFIRMATION_OPTIONS} from 'app/shared/constants/binary-options.constants';
import {ITEMS_PER_PAGE} from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { LazyLoadEvent, MessageService, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import {OrganicGrowthOverviewDataService} from '../../services/organic-growth-overview-data.service';
import {OrganicGrowthOverviewService} from '../../services/organic-growth-overview.service';
import {ORGANIC_GROWTH_ALL_COLUMNS} from 'app/shared/constants/organic-growth-overview-table.constants';
import {OrganicGrowthPermissionsService} from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import {
  IOrganicGrowthGeneralInfo,
  IPanel,
  IPopulationType,
  IRequestParameter,
  OperationDialogData
} from 'app/shared/models/organic-growth-general-info.model';
import {
  ILocationOverviewFilters,
  LocationOverviewFilters
} from 'app/shared/models/location-overview-filters.model';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import {Router} from '@angular/router';
import {LocationFormService} from 'app/core/features/location-management/services/location-form.service';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import { UserFiltersService } from 'app/core/services';
import {User} from 'app/shared/models/user.model';
import {AccountService} from 'app/core/services/account.service';
import {IUserFilters} from 'app/shared/models/user-filters.model';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import {RIGHT_PANEL_OPENING_MODS} from 'app/shared/constants/right-panel-opening-mods.constants';
import {LOCATION_MANAGEMENT_MENU_TITLES} from 'app/shared/constants/menu-options.constants';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {HelperService} from 'app/core/services/helper.service';
import {AlertService} from 'app/core/services/alert.service';
import {MatDialog} from '@angular/material/dialog';
import {
  OrganicGrowthReviewDialogComponent
} from '../organic-growth-review-dialog/organic-growth-review-dialog.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { OperationConfirmationDialogComponent } from 'app/core/features/organic-growth/components/operation-confirmation-dialog/operation-confirmation-dialog.component';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ToastModule } from 'primeng/toast';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { UserFiltersComponent } from '../../../../../shared/components/user-filters/user-filters.component';
import { OrganicGrowthTableOverlayPanelComponent } from './organic-growth-table-overlay-panel/organic-growth-table-overlay-panel.component';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCheckbox } from '@angular/material/checkbox';
import { ClearSelectionComponent } from '../../../../../shared/components/clear-selection/clear-selection.component';
import { CalendarModule } from 'primeng/calendar';
import { MatTooltip } from '@angular/material/tooltip';
import { NgClass, AsyncPipe, UpperCasePipe, DatePipe } from '@angular/common';
import { MatDivider } from '@angular/material/divider';
import { TooltipModule } from 'primeng/tooltip';
import { YesNoPipe as YesNoPipe_1 } from '../../../../../shared/pipes/yes-no.pipe';
import { StatusPipe } from '../../../../../shared/pipes/status.pipe';
import { RowSelectedPipe } from '../../../../../shared/pipes/row-selected.pipe';
import { WarningPipe } from 'app/core/features/organic-growth/pipes/organic-growth-warning.pipe';
import { OGEditablePipe } from 'app/core/features/organic-growth/pipes/organic-growth-edit-accessibility.pipe';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { OrganicGrowthTooltipPipe } from 'app/core/features/organic-growth/pipes/organic-growth-tooltip.pipe';
import { ALERT_TIMEOUT } from 'app/core/components/alert/alert-config';

@Component({
    selector: 'jhi-organic-growth-overview-table',
    templateUrl: './organic-growth-overview-table.component.html',
    styleUrls: ['../../organic-growth.scss'],
    providers: [MessageService],
    standalone: true,
    imports: [ToastModule, JhiAlertComponent, OverlayPanelModule, UserFiltersComponent, OrganicGrowthTableOverlayPanelComponent, MatIcon, MatSlideToggle, FormsModule, ReactiveFormsModule, MatButton, FaIconComponent, TableModule, PrimeTemplate, MatCheckbox, ClearSelectionComponent, MultiSelectModule, CalendarModule, MatTooltip, NgClass, MatDivider, TooltipModule, AsyncPipe, UpperCasePipe, DatePipe, YesNoPipe_1, StatusPipe, RowSelectedPipe, WarningPipe, OGEditablePipe, ScopePipe, OrganicGrowthTooltipPipe]
})
export class OrganicGrowthOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked, OnDestroy {
    private readonly cdr = inject(ChangeDetectorRef);
    helperService = inject(HelperService);
    private readonly organicGrowthOverviewService = inject(OrganicGrowthOverviewService);
    private readonly organicGrowthOverviewDataService = inject(OrganicGrowthOverviewDataService);
    private readonly organicGrowthPermissionsService = inject(OrganicGrowthPermissionsService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly userFiltersService = inject(UserFiltersService);
    private readonly locationFormService = inject(LocationFormService);
    private readonly alertService = inject(AlertService);
    private readonly accountService = inject(AccountService);
    private readonly messageService = inject(MessageService);
    private readonly dialog = inject(MatDialog);
    private readonly router = inject(Router);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @ViewChild('organicGrowthTable') organicGrowthTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;
    @Output() rightPanelOpened = new EventEmitter<IPanel>();
    @Output() rightPanelClosed = new EventEmitter<void>();

    isOgContributor: boolean;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    ROWS_PER_PAGE_OPTIONS = 20;
    allCols: IGridColumn[] = [];
    tableRows: IOrganicGrowthGeneralInfo[] = [];
    gridFrozenWidth;
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationOverviewFilters;
    locationStatusOptions: string[];
    ogScopes: string[];
    adjustmentReasonCodes: string[];
    adjustmentReasonDescriptions: string[];
    exclusionOptions: boolean[];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    currentPeriodId: number;
    currentFilterType: number;
    warnings: boolean;
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    FILTER_TYPE = FILTER_TYPE;

    lazyLoadEvent: LazyLoadEvent;
    userFilters: IUserFilters;
    account: User;
    isScrollable: boolean;
    screenName = LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH;
    populationResponse: IPopulationType;
    minNumberOfScrollableColumns = 2;
    showDiscrepanciesControl: FormControl;
    showDiscrepanciesDefaultValue = true;
    panelData: IPanel;
    readonly exclusionOptionsDropdown = 'exclusionOptions';
    readonly isIncluded = 'isIncluded';

    selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);


    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.extractCurrentNavigation();
    }

    ngOnInit() {
        this.checkIfUserIsOrganicGrowthMember();
        this.listenToTableRefresh();
        this.listenToSearchChanges();
        this.listenToPeriodChanges();
        this.listenToFilterTypeChanges();
        this.listenToScrollableBodyEvents();
        this.getUserIdentity();
        this.instantiateFormControl();
        this.setControlForDefaultValue();
        this.listenToDiscrepanciesChanges();
        this.listenToTableDataChanges();
        this.filters = new LocationOverviewFilters();
        if (this.panelData) {
            this.openRightPanel(this.panelData.id, this.panelData.mode);
        }
    }

    private checkIfUserIsOrganicGrowthMember(): void {
        const ogRole = this.organicGrowthPermissionsService.getMostPermissiveRoleAvailable()?.value;
        this.isOgContributor =
            ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR ||
            ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR;
    }

    private instantiateFormControl(): void {
        this.showDiscrepanciesControl = new FormControl();
    }

    private setControlForDefaultValue(): void {
        this.showDiscrepanciesControl.setValue(this.showDiscrepanciesDefaultValue);
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.panelData = state.organicGrowthPanelData;
        }
    }

    listenToDiscrepanciesChanges(): void {
        this.showDiscrepanciesControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.clearFilters();
        });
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

    listenToTableDataChanges(): void {
        this.organicGrowthOverviewDataService.getTableData().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                if (!this.panelData) {
                    this.rightPanelClosed.next();
                }
                delete this.panelData;
            }
        });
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

        this.userFiltersService.getUserFilters(params)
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
        const newFilters = { ...this.userFilters.filters as Object };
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

        this.userFiltersService.saveUserFilters(userFilters)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp?.body?.filters),
                };

                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.onSuccess();
            },
            error: (err: any) => {
                this.onError();
            }
        });
    }

    setGridScrollableColumns(): void {
        this.allCols = ORGANIC_GROWTH_ALL_COLUMNS.filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    onError(): void {
        this.alertService.error('Filters could not pe updated.');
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
        if (this.currentPeriodId && this.currentFilterType) {
            this.populateOrganicGrowthsTable();
        }
    }

    listenToSearchChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToPeriodChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentPeriodId = resp.id;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToFilterTypeChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentFilterType()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentFilterType = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.organicGrowthOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateOrganicGrowthsTable();
            });
    }

    openRightPanel(id: number, mode: string) {
        const panelData = {
            id,
            mode
        };
        this.rightPanelOpened.emit(panelData);
    }

    openReviewDialog(organicGrowthData: IOrganicGrowthGeneralInfo): void {
        this.dialog.open(OrganicGrowthReviewDialogComponent, {
            data: organicGrowthData,
            width: '700px',
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        });
    }

    changeStatus(row: IOrganicGrowthGeneralInfo): void {
        this.dialog.open(OperationConfirmationDialogComponent, {
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            data: {
                row,
                isIncludeAction: !row?.isIncluded
            } as OperationDialogData
        })
        .afterClosed()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            if (resp) {
                this.rightPanelClosed.emit();
                const newIncluded = row.isIncluded;
                this.organicGrowthOverviewService.updateInclusionStatus(row.id, newIncluded).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                    next: () => {
                        const isIncludeAction = !row.isIncluded;
                        const summary = isIncludeAction ? 'Operation Inclusion Confirmation' : 'Operation Exclusion Confirmation';
                        const detail = isIncludeAction
                            ? `You have successfully Included the operation ${row.globalCode} - ${row.globalName} in the organic growth data, and it is now available for consumption and reporting.`
                            : `You have successfully Excluded the operation ${row.globalCode} - ${row.globalName} from the organic growth data, and it is no longer available for consumption and reporting.`;
                        this.messageService.add({ severity: 'success', summary, detail, life: ALERT_TIMEOUT });
                        this.organicGrowthOverviewDataService.setTableRowsRefresh();
                    },
                    error: () => {
                        const isIncludeAction = !row.isIncluded;
                        const summary = isIncludeAction ? 'Operation Inclusion Failed' : 'Operation Exclusion Failed';
                        const detail = isIncludeAction
                            ? `Including operation ${row.globalCode} - ${row.globalName} failed.`
                            : `Excluding operation ${row.globalCode} - ${row.globalName} failed.`;
                        this.messageService.add({ severity: 'error', summary, detail, life: ALERT_TIMEOUT });
                    }
                });
            }
        });
    }

    getRequestParams(event?: LazyLoadEvent) {
        const params: any = {
            periodId: this.currentPeriodId,
            size: event ? event.rows : this.lazyLoadEvent?.rows,
            showDiscrepancies: this.showDiscrepanciesControl?.value,
            ...(this.currentFilterType ? { filterType: this.currentFilterType } : {}),
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.warnings ? { warnings: !!this.warnings } : {})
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
            if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'createdDate');
            this.firstRecord = this.organicGrowthTable?.first + 1;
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
        if (field === 'locationStatus') {
            params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.id ?? locationObject.name);
            return;
        }
        if (field === this.exclusionOptionsDropdown) {
            params[field] = this.filters[field]?.map(fieldObject => this.negateYesNoLabels(fieldObject.name ?? fieldObject.label));
            return;
        }
        params[field] = this.filters[field]?.map(fieldObject => fieldObject.id ?? fieldObject.name);
    }

    private negateYesNoLabels(label: string): string {
        return label === CONFIRMATION_OPTIONS.YES ? CONFIRMATION_OPTIONS.NO : CONFIRMATION_OPTIONS.YES;
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.organicGrowthTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.organicGrowthOverviewDataService.setTableRowsRefresh();
    }

    emitTableData(): void {
        const tableData: IRequestParameter = {
            exportParams: this.requestParams,
            gridHasRows: this.tableRows && !!this.tableRows.length
        };
        this.getFilterParams(tableData.exportParams);
        this.organicGrowthOverviewDataService.setTableData(tableData);
    }

    private populateOrganicGrowthsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.organicGrowthOverviewService.filterOrganicGrowths(this.requestParams)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.organicGrowths.content.map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.organicGrowths.totalElements;
                    this.firstRecord = this.organicGrowthTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.emitTableData();
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private mapMultiselectFilters(resp: IPopulationType): void {
        const multiselectColumns = this.allCols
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

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: string[] | boolean[]): void {
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            this[column.filterOptions] = responseValues.map((value: any, index: number) => {
                if (typeof value === 'object' && value !== null) {
                    return { id: value.id ?? value.code ?? index, name: value.name ?? value.label ?? value.value ?? '' };
                }
                const normalizedValue = (typeof value === 'boolean' && column.type === 'boolean')
                    ? YesNoPipe.prototype.transform(!value)
                    : value;
                return { id: value ?? index, name: normalizedValue as string };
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
            if (column?.labelComposition?.length === 3) {
                const shortName = column.labelComposition.pop();
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition, shortName);
            } else {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: IPopulationType): string[] | boolean[] {
        switch (field) {
            case 'locationStatus':
                return resp.dropdowns?.locationStatuses ? resp.dropdowns.locationStatuses : [];
            case 'isInScope':
                return resp.dropdowns?.ogScopes ? resp.dropdowns.ogScopes : [];
            case 'adjustmentReasonCode':
                return resp.dropdowns?.adjustmentReasonCodes ? resp.dropdowns.adjustmentReasonCodes : [];
            case 'adjustmentReasonDescription':
                return resp.dropdowns?.adjustmentReasonDescriptions ? resp.dropdowns.adjustmentReasonDescriptions : [];
            case this.isIncluded:
                return resp.dropdowns?.exclusionOptions ? resp.dropdowns.exclusionOptions : [];
            case 'ogStatus':
                return resp.dropdowns?.ogStatuses ? resp.dropdowns.ogStatuses : [];
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: IOrganicGrowthGeneralInfo): IOrganicGrowthGeneralInfo {
        return {
            ...gridRow,
            ...gridRow.location,
            globalName: gridRow.location.globalShopName,
            globalCode: gridRow.location.globalShopCode,
            adjustmentReasonCode: gridRow.reason ? gridRow.reason.adjustmentReasonCode : null,
            adjustmentReasonDescription: gridRow.reason ? gridRow.reason.adjustmentReasonDescription : null,
            ogComments: gridRow.ogComments
        };
    }

    rowTrackById = (index: number, item: any) => {
        return item.organicGrowthId;
    };

    clearFilters(): void {
        this.filters = new LocationOverviewFilters();
        this.organicGrowthTable.reset();
        this.clearColumnFilters();
        this.selectionService.clearSelections();
    }

    clearColumnFilters(): void {
        for (const filter of this.multiselectFilters) {
            filter.value = null;
        };
    }

    ngOnDestroy(): void {
        this.selectionService.clearSelections();
    }
}
