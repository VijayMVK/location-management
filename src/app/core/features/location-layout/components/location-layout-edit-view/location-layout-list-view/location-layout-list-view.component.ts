import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { Router } from '@angular/router';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { FILES_ALL_COLUMNS } from 'app/core/features/location-layout/constants/location-layout-list-view.constants';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { FilesFilters } from 'app/core/features/location-layout/models/files-filters.model';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { BYTES, MEGA_BYTES } from 'app/core/features/location-layout/constants/file-size.constants';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { Paginator, PaginatorModule } from 'primeng/paginator';
import { AlertService } from 'app/core/services/alert.service';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { HttpErrorResponse } from '@angular/common/http';
import { extractCustomErrorMessageFromBlob } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpLocationCustomError } from 'app/core/features/location-layout/models/http-location-custom-error.model';
import { HelperService } from 'app/core/services/helper.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { NgClass, AsyncPipe, DatePipe } from '@angular/common';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';
import { IsLayoutFilePdfPipe } from 'app/core/features/location-layout/pipes/is-layout-file-pdf.pipe';
import { IsLayoutMenuOptionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-menu-option-visible.pipe';
import { RowSelectedPipe } from 'app/shared/pipes/row-selected.pipe';

@Component({
    selector: 'jhi-location-layout-list-view',
    templateUrl: './location-layout-list-view.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, TableModule, PrimeTemplate, MatCheckbox, FormsModule, CalendarModule, MatIcon, MatTooltip, MatMenuTrigger, MatMenu, MatMenuItem, NgClass, PaginatorModule, AsyncPipe, DatePipe, FileSizeConversionPipe, IsLayoutMenuOptionVisiblePipe, IsLayoutFilePdfPipe, RowSelectedPipe]
})
export class LocationLayoutListViewComponent implements OnInit {
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    private readonly locationLayoutPrintService = inject(LocationLayoutPrintService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    helperService = inject(HelperService);
    private readonly alertService = inject(AlertService);
    cdr = inject(ChangeDetectorRef);
    router = inject(Router);

    @ViewChild('listViewTable', {static: true}) listViewTable: Table;
    @Input() set selectedLayout(newSelectedLayout: ILayoutVersion) {
        this.layout = newSelectedLayout;
        this.filters = new FilesFilters();
        this.currentSearch = null;
        this.listViewTable.reset();
    }
    @Input() isPageInEditMode: boolean;

    @Output() fileSelected: EventEmitter<ILayoutFile[]> = new EventEmitter();
    @ViewChild('tablePaginator', { static: true}) tablePaginator: Paginator;

    layout: ILayoutVersion;
    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];
    selectedFiles: ILayoutFile[] = [];
    allSelectedOnPage: boolean;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    allCols = FILES_ALL_COLUMNS;

    tableRows: ILayoutFile[] = [];
    visibleTableRows: ILayoutFile[] = [];
    filters: FilesFilters = new FilesFilters();
    isSearchFilter: boolean = false;
    loading$ = new BehaviorSubject<boolean>(false);

    lazyLoadEvent: LazyLoadEvent;
    rowsPerPage: number = 10;
    firstRecord: number;
    lastRecord: number;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToFilesRefresh();
        this.listenToSearchChanges();
    }

    listenToFilesRefresh(): void {
        this.locationLayoutEditViewDataService
            .getFilesRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.lazyLoad(this.lazyLoadEvent));
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateListViewTable();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.allSelectedOnPage = event.checked;
        for (const location of this.tableRows) {
            this.selectItem(event, location);
        }
        this.emitSelectedFiles();
    }

    allOnPageAreSelected(): boolean {
        if (!this.selectedIds.length) {
            return false;
        }
        return this.tableRows.every(location => this.selectedIds.includes(location.id));
    }

    selectItem(event: MatCheckboxChange, location: any): void {
        const index = this.selectedIds.indexOf(location.id);

        if (index === -1 && event.checked) {
            this.selectedIds.push(location.id);
            if (!this.selectedFiles.some(file => file.id === location.id)) {
                this.selectedFiles.push(location);
            }
        } else if (index !== -1 && !event.checked) {
            this.selectedIds.splice(index, 1);
            this.selectedFiles = this.selectedFiles.filter(file => file.id !== location.id);
        }
        this.allSelectedOnPage = this.allOnPageAreSelected();
    }

    emitSelectedFiles(): void {
        this.fileSelected.next(this.selectedFiles);
    }

    clearFilters(): void {
        this.filters = new FilesFilters();
        this.listViewTable.reset();
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };

        this.getFilterParams(params);

        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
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
        }

        const dateFilterFields = this.allCols
            .filter(col => col.filterType === 'date')
            .map(col => col.filterField);

        for (const field of dateFilterFields) {
            if (this.filters[field]) {
                const date = this.filters[field];
                const [day, month, year] = [
                    date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                    date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                    date.getFullYear()
                ];
                params[field] = [day, month, year].join('/');
            }
        }
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new FilesFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    performFilterSearch($event, col, filterType): void {
        this.listViewTable?.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    private syncSelectedFilesWithCurrentRows(): void {
        for (const row of this.tableRows) {
            if (this.selectedIds?.includes(row.id)) {
                const existingIndex = this.selectedFiles.findIndex(file => file.id === row.id);
                if (existingIndex === -1) {
                    this.selectedFiles.push(row);
                } else {
                    this.selectedFiles[existingIndex] = row;
                }
            }
        }
    }

    private populateListViewTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationLayoutEditViewService
            .getFiles(this.layout.id, this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.tableRows = resp.body;
                    this.tablePaginator.changePage(0);
                    this.setVisibleTableRowsAccordingToPaginator();
                    this.syncSelectedFilesWithCurrentRows();
                    this.allSelectedOnPage = this.allOnPageAreSelected();
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                    this.locationLayoutEditViewDataService.setHasFiles(!!this.tableRows && !!this.tableRows.length);
                },
                error: (error: HttpErrorResponse) => {
                    this.loading$.next(false);
                    if (error?.error?.message) {
                        this.alertService.error(error.error.message, null, null);
                    }
                }
            });
    }

    listenToSearchChanges(): void {
        this.locationLayoutEditViewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    setVisibleTableRowsAccordingToPaginator(): void {
        this.firstRecord = this.tablePaginator.getPage() * this.rowsPerPage + 1;
        this.lastRecord = Math.min(this.firstRecord + this.rowsPerPage - 1, this.tableRows.length);
        this.visibleTableRows = this.tableRows.slice(this.firstRecord - 1, this.lastRecord);
    }

    rowTrackById = (index: number, item: any) => {
        return item.id;
    };

    openFileDetail(file: ILayoutFile, isEdit = false) {
        file.editMode = isEdit;
        this.locationLayoutEditViewDataService.setFileDetails(file);
    }

    downloadFile(file: ILayoutFile) {
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutEditViewService.downloadFile(file.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            },
            error: (err: HttpErrorResponse) => {
                (async () => {
                    const customErrorMessage: HttpLocationCustomError = await extractCustomErrorMessageFromBlob(err);
                    this.alertService.error(customErrorMessage.message, null, null);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                })();
            }
        });        
    }

    markFile(file: ILayoutFile) {
        const params = {
            locationLayoutPackageId: this.layout.id,
            fileIds: [file.id]
        };
        const message = file.pendingDeletion ? 'restored' : 'marked as deletion';

        this.locationLayoutEditViewService.markFiles(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.populateListViewTable();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess(message);
            },
            error: (err) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });        
    }

    printFile(file: ILayoutFile) {
        this.locationLayoutPrintService.printFiles([file]);
    }

    onSuccess(message: string) {
        this.alertService.success(`The file has been successfully ${message}!`, null, null);
    }

    onError(message: string) {
        this.alertService.error(message, null, null);
    }
}
