import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { HelperService } from 'app/core/services/helper.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { HttpErrorResponse } from '@angular/common/http';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { IsLayoutFilePdfPipe } from 'app/core/features/location-layout/pipes/is-layout-file-pdf.pipe';
import { IsLayoutMenuOptionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-menu-option-visible.pipe';
import { MatCard, MatCardHeader, MatCardContent, MatCardActions } from '@angular/material/card';
import { MatTooltip } from '@angular/material/tooltip';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';

@Component({
    selector: 'jhi-location-layout-thumbnail-view',
    templateUrl: './location-layout-thumbnail-view.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MatCard, MatCardHeader, MatCardContent, MatTooltip, MatCardActions, MatCheckbox, FormsModule, MatIcon, MatMenuTrigger, MatMenu, MatMenuItem, IsLayoutMenuOptionVisiblePipe, IsLayoutFilePdfPipe]
})
export class LocationLayoutThumbnailViewComponent implements OnInit {
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    private readonly locationLayoutPrintService = inject(LocationLayoutPrintService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    helperService = inject(HelperService);
    private readonly alertService = inject(AlertService);
    cdr = inject(ChangeDetectorRef);

    @Input() set selectedLayout(newSelectedLayout: ILayoutVersion) {
        this.layout = newSelectedLayout;
        this.currentSearch = null;
        this.requestParams = this.getRequestParams();
        this.getLocationLayouts();
    }
    @Input() isPageInEditMode: boolean;

    @Output() fileSelected: EventEmitter<ILayoutFile[]> = new EventEmitter();

    layout: ILayoutVersion;
    thumbnails: ILayoutFile[];
    selectedFiles: ILayoutFile[] = [];
    selectedIds: number[] = [];
    currentSearch: string;
    requestParams: any;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToSearchChanges();
        this.listenToFilesRefresh();
    }

    listenToFilesRefresh(): void {
        this.locationLayoutEditViewDataService
            .getFilesRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.getLocationLayouts());
    }

    onSelect() {
        if (!this.thumbnails) {
            this.emitSelectedFiles();
            return;
        }

        for (const thumbnail of this.thumbnails) {
            if (thumbnail.isSelected) {
                this.handleThumbnailSelected(thumbnail);
            } else {
                this.handleThumbnailDeselected(thumbnail);
            }
        }

        this.emitSelectedFiles();
    }

    private handleThumbnailSelected(thumbnail: ILayoutFile): void {
        const index = this.selectedIds.indexOf(thumbnail.id);
        if (index === -1) {
            this.selectedIds.push(thumbnail.id);
        }

        const existingFileIndex = this.selectedFiles.findIndex(file => file.id === thumbnail.id);
        if (existingFileIndex === -1) {
            this.selectedFiles.push(thumbnail);
        } else {
            this.selectedFiles[existingFileIndex] = thumbnail;
        }
    }

    private handleThumbnailDeselected(thumbnail: ILayoutFile): void {
        const index = this.selectedIds.indexOf(thumbnail.id);
        if (index !== -1) {
            this.selectedIds.splice(index, 1);
        }
        this.selectedFiles = this.selectedFiles.filter(file => file.id !== thumbnail.id);
    }

    private getLocationLayouts(): void {
        this.locationLayoutEditViewService
            .getFiles(this.layout.id, this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.thumbnails = resp.body;
                    this.syncSelectedFilesWithCurrentThumbnails();
                    this.helperService.detectChanges(this.cdr);
                },
                error: (error: HttpErrorResponse) => {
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
                this.getLocationLayouts();
            });
    }

    getRequestParams(): any {
        const params: any = {
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };
        params.sort = this.helperService.sort('createdDate', -1);

        return params;
    }

    private syncSelectedFilesWithCurrentThumbnails(): void {
        if (this.thumbnails && this.selectedIds.length > 0) {
            this.updateThumbnailSelectionState();
            this.syncSelectedFilesFromThumbnails();
        } else {
            this.clearThumbnailSelections();
        }
        this.emitSelectedFiles();
    }

    private updateThumbnailSelectionState(): void {
        if (!this.thumbnails) {
            return;
        }
        for (const thumbnail of this.thumbnails) {
            thumbnail.isSelected = this.selectedIds.includes(thumbnail.id);
        }
    }

    private syncSelectedFilesFromThumbnails(): void {
        if (!this.thumbnails) {
            return;
        }
        for (const thumbnail of this.thumbnails) {
            if (this.selectedIds.includes(thumbnail.id)) {
                this.addOrUpdateSelectedFile(thumbnail);
            }
        }
    }

    private addOrUpdateSelectedFile(thumbnail: ILayoutFile): void {
        const existingIndex = this.selectedFiles.findIndex(file => file.id === thumbnail.id);
        if (existingIndex === -1) {
            this.selectedFiles.push(thumbnail);
        } else {
            this.selectedFiles[existingIndex] = thumbnail;
        }
    }

    private clearThumbnailSelections(): void {
        if (this.thumbnails) {
            for (const thumbnail of this.thumbnails) {
                thumbnail.isSelected = false;
            }
        }
        this.selectedFiles = [];
    }

    emitSelectedFiles(): void {
        this.fileSelected.next(this.selectedFiles);
    }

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
            error: (error: HttpErrorResponse) => {
                this.parsingInProgressService.closeParsingInProgressDialog();
                if (error?.error?.message) {
                    this.alertService.error(error.error.message, null, null);
                }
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
                this.getLocationLayouts();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess(message);
            },
            error: (error) => {
                if (error?.error?.message) {
                    this.onError(error.error.message);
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
