import { Component, QueryList, ViewChild, ViewChildren, OnInit, ChangeDetectorRef, inject, DestroyRef, EnvironmentInjector, ViewContainerRef } from '@angular/core';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { Table, TableModule } from 'primeng/table';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { ILoyaltyTableRow } from 'app/core/features/location-loyalty/models/loyalty-overview-grid-row.model';
import { HelperService } from 'app/core/services/helper.service';
import { LoyaltyOverviewFilters } from 'app/core/features/location-loyalty/models/loyalty-overview-filters.model';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { ILoyaltyGridRequestParams, ILoyaltyGridResponse } from 'app/core/features/location-loyalty/models/loyalty-grid-response.model';
import { BehaviorSubject } from 'rxjs';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { LoyaltyBrandsDialogComponent } from './loyalty-brands-dialog/loyalty-brands-dialog.component';
import { LoyaltyPartnerProgramsDialogComponent } from './loyalty-partner-programs-dialog/loyalty-partner-programs-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { User } from 'app/shared/models/user.model';
import { AccountService } from 'app/core/services/account.service';
import { OverlayPanel, OverlayPanelModule } from 'primeng/overlaypanel';
import { AlertService } from 'app/core/services/alert.service';
import { FILTER_ACKNOWLEDGEMENT, LOYALTY_SCREEN_NAME } from 'app/shared/constants/location-loyalty-general.constants';
import { UserFiltersService } from 'app/core/services';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { LOYALTY_ALL_COLUMNS } from 'app/shared/constants/loyalty-overview-table.constants';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { UserFiltersComponent } from '../../../../../../shared/components/user-filters/user-filters.component';
import { LoyaltyOverviewActionsComponent } from '../loyalty-overview-actions/loyalty-overview-actions.component';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { NgClass, AsyncPipe, DatePipe } from '@angular/common';
import { MatDivider } from '@angular/material/divider';
import { YesNoPipe as YesNoPipe_1 } from '../../../../../../shared/pipes/yes-no.pipe';
import { StatusPipe } from '../../../../../../shared/pipes/status.pipe';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';

@Component({
    selector: 'app-loyalty-overview-table',
    templateUrl: './loyalty-overview-table.component.html',
    styleUrls: ['../../../location-loyalty.scss'],
    standalone: true,
    imports: [JhiAlertComponent, OverlayPanelModule, UserFiltersComponent, GeneralSearchComponent, LoyaltyOverviewActionsComponent, MatButton, MatTooltip, MatIcon, FaIconComponent, TableModule, PrimeTemplate, MultiSelectModule, FormsModule, CalendarModule, NgClass, MatDivider, AsyncPipe, DatePipe, YesNoPipe_1, StatusPipe]
})
export class LoyaltyOverviewTableComponent implements OnInit {
  private readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
  private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);
  private readonly locationLoyaltyLockService = inject(LocationLoyaltyLockService);
  private readonly loyaltyOverviewService = inject(LoyaltyOverviewService);
  private readonly userFiltersService = inject(UserFiltersService);
  private readonly accountService = inject(AccountService);
  private readonly alertService = inject(AlertService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly helperService = inject(HelperService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly environmentInjector = inject(EnvironmentInjector);

  @ViewChild('loyaltyTable', { static: true }) loyaltyTable: Table;
  @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
  @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

  private readonly destroyRef = inject(DestroyRef);

  FILTER_TYPE = FILTER_TYPE;
  RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;

  rightPanelSelection: ILoyaltyRightPanelSelection;
  brandsDialogWidth = '800px';
  partnerProgramsDialogWidth = '800px';
  currentSearch: string;
  rowsPerPage: number;
  isScrollable: boolean;
  totalRecords: number;
    loading$ = new BehaviorSubject<boolean>(false);
  tableRows: ILoyaltyTableRow[] = [];
  allCols = LOYALTY_ALL_COLUMNS;
  lazyLoadEvent: LazyLoadEvent;
  isSearchFilter: boolean;
  firstRecord: number;
  lastRecord: number;
  requestParams: ILoyaltyGridRequestParams;
  filters: LoyaltyOverviewFilters;
  userFilters: IUserFilters;
  account: User;
  locationId: number;
  populationResponse: ILoyaltyGridResponse;
  loyaltyParticipationOptions: string[];
  locationStatusOptions: string[];
  brandTypeOptions: string[];
  transitLocationTypeOptions: string[];
  terminalTypeOptions: string[];
  serviceTypeOptions: string[];
  cuisineTypeOptions: string[];
  dietaryTypeOptions: string[];


  constructor() {
    this.extractCurrentNavigation();
    this.rowsPerPage = ITEMS_PER_PAGE;
    this.filters = new LoyaltyOverviewFilters();
  }

  ngOnInit(): void {
    this.listenToSearchChanges();
    this.listenToOpenRightPanelChanges();
    this.listenToTableRefresh();
    this.getUserIdentity();
  }

  listenToSearchChanges(): void {
    this.locationLoyaltyDataService
      .getCurrentSearch()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.currentSearch = resp;
        this.requestParams = this.getRequestParams();
        this.clearFilters();
      });
  }

  private listenToOpenRightPanelChanges(): void {
    this.locationLoyaltyDataService
      .getRightPanelSelection()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.rightPanelSelection = resp;
      });
  }

  private listenToTableRefresh(): void {
    this.locationLoyaltyDataService
      .getTableRowsRefresh()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(successMessage => {
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateLoyaltyTable();
      });
  }

  lazyLoad(event: LazyLoadEvent): void {
    this.lazyLoadEvent = event;
    this.locationLoyaltyLockService.unlockRightPanel();
    this.requestParams = this.getRequestParams(this.lazyLoadEvent);
    this.populateLoyaltyTable();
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
      screenName: LOYALTY_SCREEN_NAME
    };

    this.userFiltersService.getUserFilters(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.userFilters = {
          ...resp.body,
          screenName: LOYALTY_SCREEN_NAME,
          filters: resp.body.filters ? JSON.parse(resp.body.filters) : {}
        };
        this.setGridScrollableColumns();
      });
  }

  saveUserFilters($event): void {
    this.overlayPanelUserFilters.hide();
    const newFilters = { ...this.userFilters.filters as Object};
    for(const key of Object.keys(newFilters)) {
      const newFilter = $event?.find(filter => filter.field === key);
      newFilters[key] = !!newFilter?.isVisible;
    };
    const userFilters = {
      ...this.userFilters,
      login: this.account?.login,
      screenName: LOYALTY_SCREEN_NAME,
      filters: JSON.stringify(newFilters)
    };

    this.userFiltersService.saveUserFilters(userFilters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.userFilters = {
            ...resp.body,
            filters: JSON.parse(resp.body.filters)
          };
          this.setGridScrollableColumns();
          this.mapMultiselectFilters(this.populationResponse);
          this.alertService.success(FILTER_ACKNOWLEDGEMENT.SUCCESS);
        },
        error: (err) => this.alertService.error(FILTER_ACKNOWLEDGEMENT.ERROR)
      });
  }

  setGridScrollableColumns(): void {
    this.allCols = LOYALTY_ALL_COLUMNS.filter(
      col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
    );
    if (!!this.allCols && !!this.allCols.length) {
      this.isScrollable = true;
    } else {
      this.isScrollable = false;
    }
    this.helperService.detectChanges(this.cdr);
  }

  private getRequestParams(event?: LazyLoadEvent): ILoyaltyGridRequestParams {
    const params: ILoyaltyGridRequestParams = {
      size: event ? event.rows : this.lazyLoadEvent?.rows,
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
      if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
        this.lazyLoadEvent.sortOrder = -1;
      }
      params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'lastModifiedDate');
      this.firstRecord = this.loyaltyTable.first + 1;
    }

    return params;
  }

  private getFilterParams(params: ILoyaltyGridRequestParams): void {
    if (this.hasEmptyFilters()) {
      return;
    }

    const freeInputFilterFields = this.allCols
      .filter(col => col.filterType === FILTER_TYPE.TEXT)
      .map(col => col.filterField);
    for(const field of freeInputFilterFields) {
      if (this.filters[field]) {
        params[field] = this.filters[field];
      }
    };

    const multiselectFilterFields = this.allCols.filter(col => col.filterType === FILTER_TYPE.MULTISELECT);
    for(const col of multiselectFilterFields) {
      const field = col.filterField;
      if (this.filters[field]) {
        this.getParamsFromSimpleMultiselect(col, params);
      }

    };

    const dateFilterFields = this.allCols
      .filter(col => col.filterType === FILTER_TYPE.DATE_RANGE)
      .map(col => col.filterField);
    for (const field of dateFilterFields) {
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

  private getParamsFromSimpleMultiselect(col: IGridColumn, params: ILoyaltyGridRequestParams): void {
    const field = col.filterField;
    params[field] = this.filters[field];
  }

  private hasEmptyFilters(): boolean {
    return this.filters.hasEmptyFilters();
  }

  private populateLoyaltyTable(): void {
    queueMicrotask(() => this.loading$.next(true));
    this.loyaltyOverviewService.getLoyalties(this.requestParams)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.tableRows = resp.loyaltyGrid.content;
          this.totalRecords = resp.loyaltyGrid.totalElements;
          this.firstRecord = this.loyaltyTable.first + 1;
          this.lastRecord = this.firstRecord + this.tableRows.length - 1;
          this.populationResponse = resp;
          this.mapMultiselectFilters(this.populationResponse);
          this.loading$.next(false);
          this.emitTableData();
          if (this.locationId) {
            this.openRightPanel(this.locationId, RIGHT_PANEL_OPENING_MODS.VIEW);
            this.locationId = null;
            history?.replaceState({}, document.title);
          }
        },
        error: () => {this.loading$.next(false);}
      });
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
    this.locationLoyaltyDataService.setExportParams(tableData);
  }

  private mapMultiselectFilters(resp: ILoyaltyGridResponse): void {
    const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

    for(const column of multiselectColumns) {
      const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
      this.mapSimpleMultiselectFilters(column, responseValues);
    };
  }

  private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
    if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
      this[column.filterOptions] = responseValues?.map((value, index) => ({ id: index, label: column.type === 'boolean' ? YesNoPipe.prototype.transform(value) : value, value }));
    }
  }

  private getMultiselectValuesByColumnField(field: string, resp: ILoyaltyGridResponse): any[] {
    return resp?.dropdown?.[field] || null;
  }

  clearFilters(): void {
    this.filters = new LoyaltyOverviewFilters();
    this.loyaltyTable?.reset();
    this.clearColumnFilters();
  }

  private clearColumnFilters(): void {
    for(const filter of this.multiselectFilters) {
      filter.value = [];
    }
  }

  trackByField = (index: number, column: any) => {
    return this.locationManagementTrackByService.trackByField(index, column);
  }
  rowTrackById = (index: number, column: any) => {
    return this.locationManagementTrackByService.trackById(index, column);
  }

  openRightPanel(id: number, openingMode: string): void {
    const rightPanelSelection: ILoyaltyRightPanelSelection = {id, openingMode};
    this.locationLoyaltyLockService.lockRightPanel(rightPanelSelection);
  }

  openBrandsDialog(loyaltyData: ILoyaltyTableRow) {
    this.dialog.open(LoyaltyBrandsDialogComponent, {
      data: loyaltyData,
      width: this.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: this.viewContainerRef,
      injector: this.environmentInjector
    });
  }

  openPartnerProgramsDialog(loyaltyData: ILoyaltyTableRow) {
    this.dialog.open(LoyaltyPartnerProgramsDialogComponent, {
      data: loyaltyData,
      width: this.partnerProgramsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: this.viewContainerRef,
      injector: this.environmentInjector
    });
  }

  private extractCurrentNavigation(): void {
    const currentNavigation = this.router.getCurrentNavigation();
    if (currentNavigation?.extras?.state) {
      const state = this.router?.getCurrentNavigation()?.extras?.state;
      this.locationId = state?.locationId;
    }
  }
}
