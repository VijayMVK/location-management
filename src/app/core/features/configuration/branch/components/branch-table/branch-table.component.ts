import {ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnInit, ViewChild} from '@angular/core';
import {BranchFilters, IBranchFilters} from 'app/core/features/configuration/branch/models/branch-filters.model';
import {IBranch} from 'app/shared/models/branch.model';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import {BehaviorSubject, catchError} from 'rxjs';
import {BranchDataService} from '../../services/branch-data.service';
import {BranchService} from '../../services/branch.service';
import {BRANCH_ALL_COLUMNS} from 'app/core/features/configuration/branch/constants/branch-table-columns.constants';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { HelperService } from 'app/core/services/helper.service';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BranchLockService } from 'app/core/features/configuration/branch/services/branch-lock.service';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { GridScrollbarDirective } from '../../../../../../shared/directives/grid-scrollbar.directive';
import { MultiSelectModule } from 'primeng/multiselect';
import { FormsModule } from '@angular/forms';
import { NgClass, AsyncPipe, TitleCasePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { RowSelectedPipe } from '../../../../../../shared/pipes/row-selected.pipe';
import { PaginatorTableComponent } from 'app/core/features/configuration/shared/components/paginator-table/paginator-table.component';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { Page } from 'app/shared/models/page.model';


@Component({
    selector: 'jhi-branch-table',
    templateUrl: './branch-table.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [
        JhiAlertComponent,
        MatButton,
        FaIconComponent,
        TableModule,
        GridScrollbarDirective,
        PrimeTemplate,
        MultiSelectModule,
        FormsModule,
        NgClass,
        MatCheckbox,
        MatTooltip,
        AsyncPipe,
        TitleCasePipe,
        RowSelectedPipe,
        PaginatorTableComponent
    ],
})
export class BranchTableComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly branchLockService = inject(BranchLockService);
    branchDataService = inject(BranchDataService);
    branchService = inject(BranchService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    private readonly configurationPermissionService = inject(ConfigurationPermissionsService);

    @ViewChild('branchTable', {static:true}) branchTable: Table;

    private readonly destroyRef = inject(DestroyRef);
    
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;
    innerWidth: number;

    tableRows: IBranch[] = [];
    filters: IBranchFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;

    constructor() {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.allCols = BRANCH_ALL_COLUMNS.filter(col => !(col.field === 'buttons' && this.configurationPermissionService.isHiddenForMostPermissiveRole([USER_ROLE_TYPES.LM_CONFIGURATION_GUEST])));
    }

    ngOnInit() {
        this.filters = new BranchFilters();
        this.onResize();
        this.listenToSearchChanges();
        this.listenToTableRefresh();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.branchDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.branchDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateBranchTable();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateBranchTable();
    }

    selectItem(event: MatCheckboxChange, location: any): void {
        const index = this.selectedIds.indexOf(location.id);

        if (index === -1 && event.checked) {
            this.selectedIds.push(location.id);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds.splice(index, 1);
        }
        this.emitTableData();
    }

    clearFilters(): void {
        this.filters = new BranchFilters();
        this.branchTable.reset();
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
            this.firstRecord = this.branchTable.first + 1;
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
        const emptyFilters = new BranchFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    openAddEditDialog(branch: IBranch): void {
        this.branchLockService.openAddEditDialog(branch);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ids: this.selectedIds || [],
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.branchDataService.setTableData(tableData);
    }

    private populateBranchTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.branchService
            .getBranch(this.requestParams)
            .pipe(
                catchError((err) => { this.loading$.next(false); throw err; }),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(resp => this.onDataLoaded(resp));
    }

    private onDataLoaded(resp: Page<IBranch>): void {
        this.tableRows = resp.content;
        this.totalRecords = resp.totalElements;
        this.firstRecord = this.branchTable.first + 1;
        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
        this.loading$.next(false);
        this.emitTableData();
        this.helperService.detectChanges(this.cdr);
    }

    rowTrackById = (index: number, item: any) => item.id;
}
