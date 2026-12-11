import { AfterViewChecked, ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IRuleAggregation } from 'app/shared/models/rule-aggregation.model';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject, fromEvent } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PaxConfigurationService } from '../../../../services/pax-configuration.service';
import { MAIN_STORE_TABLE_COLUMNS } from 'app/shared/constants/pax-configuration-main-store-selection-table.constants';
import { HelperService } from 'app/core/services/helper.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgStyle, NgClass, AsyncPipe } from '@angular/common';
import { MatRadioButton } from '@angular/material/radio';
import { PaxScrollbarPipe } from 'app/shared/pipes/pax-scrollbar.pipe';

@Component({
    selector: 'jhi-main-store-selection-dialog',
    templateUrl: './pax-configuration-main-store-selection-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, FormsModule, MatButton, MatTooltip, FaIconComponent, TableModule, PrimeTemplate, NgStyle, NgClass, MatRadioButton, MatDialogActions, MatDialogClose, AsyncPipe, PaxScrollbarPipe]
})
export class PaxConfigurationMainStoreSelectionDialogComponent implements OnInit, AfterViewChecked {
    data = inject(MAT_DIALOG_DATA);
    paxConfigService = inject(PaxConfigurationService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);

    @ViewChild('mainStoreTable', { static: true }) mainStoreTable: Table;
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    rule: IRuleAggregation;
    configuration: IPaxConfigurationSelection;
    currentSearch: string;
    tableColumns = MAIN_STORE_TABLE_COLUMNS;
    tableRows: ILocationGeneralInfo[] = [];
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    rowsPerPage = ITEMS_PER_PAGE;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent;
    mainStore: ILocationGeneralInfo;
    mainStoreChanged: boolean;
    requestParams: any;
    loading$ = new BehaviorSubject<boolean>(false);

    ngOnInit() {
        ({ rule: this.rule, configuration: this.configuration, mainStore: this.mainStore } = this.data);
        this.handleSearchInput();
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateMainStoreTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            size: event.rows,
            page: this.isSearchFilter ? 0 : event.first / event.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            operationId: this.rule?.operation?.id,
            terminalId: this.rule?.terminal?.id,
            subregionId: this.configuration?.subregion?.id,
            terminalPassengerTypeForPax: this.rule?.terminalPassengerType
        };

        if (!event.sortField) {
            event.sortOrder = -1;
        }

        params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');

        if (this.isSearchFilter) {
            this.mainStoreTable.first = 0;
            this.isSearchFilter = false;
        }

        return params;
    }

    populateMainStoreTable() {
        queueMicrotask(() => this.loading$.next(true));
        this.paxConfigService
            .getStores(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            { 
                next: resp => {
                    this.tableRows = resp.body['content'];
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.mainStoreTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                 error: () => {this.loading$.next(false);}
            }
        );
    }

    isMainStore(store: ILocationGeneralInfo): boolean {
        return !!this.mainStore && this.mainStore.id === store.id;
    }

    setMainStore(store: ILocationGeneralInfo): void {
        this.mainStore = store;
        this.mainStoreChanged = true;
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.isSearchFilter = true;
        this.lazyLoad(this.lazyLoadEvent);
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }

    rowTrackById = (index: number, item: any) => item.id;

}
