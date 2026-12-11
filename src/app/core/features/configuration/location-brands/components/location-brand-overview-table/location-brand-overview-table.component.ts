import { AsyncPipe, NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, EnvironmentInjector, HostListener, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { blurActiveElementDeferred } from 'app/shared/utils/focus.util';
import { LazyLoadEvent } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { ClearSelectionComponent } from 'app/shared/components/clear-selection/clear-selection.component';
import { LOCATION_BRAND_ALL_COLUMNS } from 'app/core/features/configuration/location-brands/constants/location-brand-table-columns.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { ILocationBrandAssociation } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { ILocationBrandFilters, LocationBrandFilters } from 'app/core/features/configuration/location-brands/models/location-brand-filters.model';
import { RowSelectedPipe } from 'app/shared/pipes/row-selected.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { LocationBrandDataService } from '../../services/location-brand-data.service';
import { LocationBrandService } from '../../services/location-brand.service';
import { LocationBrandAddEditDialogComponent } from '../location-brand-add-edit-dialog/location-brand-add-edit-dialog.component';

@Component({
    selector: 'jhi-location-brand-overview-table',
    standalone: true,
    imports: [
        AsyncPipe,
        FormsModule,
        TableModule,
        InputTextModule,
        MatButtonModule,
        MatCheckboxModule,
        MatTooltipModule,
        NgClass,
        FontAwesomeModule,
        JhiAlertComponent,
        ClearSelectionComponent,
        RowSelectedPipe,
    ],
    templateUrl: './location-brand-overview-table.component.html',
    styleUrl: './location-brand-overview-table.component.scss'
})
export class LocationBrandOverviewTableComponent implements OnInit, OnDestroy {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    locationBrandDataService = inject(LocationBrandDataService);
    locationBrandService = inject(LocationBrandService);
    configTableFilterService = inject(ConfigTableFilterService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly dialog = inject(MatDialog);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @ViewChild('locationBrandTable', { static: true }) locationBrandTable: Table;

    private readonly configurationPermissionService: ConfigurationPermissionsService = inject(ConfigurationPermissionsService);
    private readonly selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    rowsPerPage = ITEMS_PER_PAGE;
    totalRecords = 0;
    firstRecord = 0;
    lastRecord = 0;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch = '';

    allCols: IGridColumn[];
    innerWidth: number;

    tableRows: ILocationBrandAssociation[] = [];
    filters: ILocationBrandFilters;
    isSearchFilter = false;
    selectedIds: number[] = [];

    lazyLoadEvent: LazyLoadEvent;

    FILTER_TYPE = FILTER_TYPE;

    constructor() {
        this.allCols = LOCATION_BRAND_ALL_COLUMNS.filter(col => !(col.field === 'buttons' && this.configurationPermissionService.isHiddenForMostPermissiveRole([USER_ROLE_TYPES.LM_CONFIGURATION_GUEST])));
        this.listenToSearchChanges();
        this.listenToGridRefresh();
    }

    ngOnInit(): void {
        this.filters = new LocationBrandFilters();
        this.onResize();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges(): void {
        this.locationBrandDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToGridRefresh(): void {
        this.locationBrandDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateLocationBrandTable();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateLocationBrandTable();
    }

    clearFilters(): void {
        this.filters = new LocationBrandFilters();
        this.locationBrandTable?.reset();
    }

    getRequestParams(event?: LazyLoadEvent): any {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent?.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
        };

        this.getFilterParams(params);

        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'brandId');
            this.isSearchFilter = false;
        } else if (this.lazyLoadEvent) {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'brandId');
            this.firstRecord = this.locationBrandTable.first + 1;
        }

        return params;
    }

    private getFilterParams(params: any): void {
        if (!this.filters) {
            return;
        }
        if (this.filters.locationBrand) {
            params.locationBrand = this.filters.locationBrand;
        }
        if (this.filters.displayBrand) {
            params.displayBrand = this.filters.displayBrand;
        }
        if (this.filters.brandRegion) {
            params.brandRegion = this.filters.brandRegion;
        }
    }

    openEditDialog(row: ILocationBrandAssociation): void {
        blurActiveElementDeferred(() => {
            this.dialog.open(LocationBrandAddEditDialogComponent, {
                data: { association: row },
                width: '650px',
                autoFocus: false,
                restoreFocus: false,
                injector: this.environmentInjector,
            });
        });
    }

    private populateLocationBrandTable(): void {
        queueMicrotask(() => this.loading$.next(true));

        this.locationBrandService
            .getLocationBrandAssociations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: resp => {
                    this.tableRows = resp.body?.content || [];
                    this.totalRecords = resp.body?.totalElements || 0;

                    this.firstRecord = this.locationBrandTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;

                    this.loading$.next(false);
                    this.emitTableData();
                    this.selectionService.checkAllSelectedOnPage(this.tableRows);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => this.loading$.next(false),
            });
    }

    private emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.locationBrandDataService.setTableData(tableData);
    }

    rowTrackById = (index: number, item: any) => item.id;

    ngOnDestroy(): void {
        this.selectionService.clearSelections();
    }
}
