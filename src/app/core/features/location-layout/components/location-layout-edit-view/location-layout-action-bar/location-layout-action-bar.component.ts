import { Component, DestroyRef, ElementRef, EnvironmentInjector, EventEmitter, inject, Input, OnInit, Output, ViewChild, ViewContainerRef } from '@angular/core';
import { SelectItem, PrimeTemplate } from 'primeng/api';
import { DEFAULT_VIEW_MODE, LOCATION_LAYOUT_VIEW_MODES } from 'app/core/features/location-layout/constants/location-layout-view-mode.constants';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { fromEvent } from 'rxjs';
import { debounceTime, map } from 'rxjs/operators';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { AlertService } from 'app/core/services/alert.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { HttpErrorResponse } from '@angular/common/http';

import { ShareLayoutDialogComponent } from '../../location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import {
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP,
    SELECTION_INCLUDES_CAD_FILES_TOOLTIP
} from 'app/shared/constants/location-management-messages.constants';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import mime from 'mime';
import { extractCustomErrorMessageFromBlob } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { HasCADFilesSelectedPipe } from 'app/core/features/location-layout/pipes/has-cad-files-selected.pipe';
import { IsLayoutMarkForDeletionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-mark-for-deletion-visible.pipe';
import { IsLayoutNewLayoutVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-new-layout-visible.pipe';
import { IsLayoutUploadVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-upload-visible.pipe';
import { HttpLocationCustomError } from 'app/core/features/location-layout/models/http-location-custom-error.model';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElementDeferred } from 'app/shared/utils/focus.util';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { SelectButtonModule } from 'primeng/selectbutton';
import { IsLayoutDetailsValidPipe } from 'app/core/features/location-layout/pipes/is-layout-details-valid.pipe';

@Component({
    selector: 'jhi-location-layout-action-bar',
    templateUrl: './location-layout-action-bar.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MatMenu, MatMenuItem, FaIconComponent, NgClass, FormsModule, MatButton, MatTooltip, SelectButtonModule, PrimeTemplate, MatMenuTrigger, IsArchiveVersionsNodeSelectedPipe, IsLayoutDetailsValidPipe, HasCADFilesSelectedPipe, IsLayoutMarkForDeletionVisiblePipe, IsLayoutUploadVisiblePipe, IsLayoutNewLayoutVisiblePipe]
})
export class LocationLayoutActionBarComponent implements OnInit {
    private readonly alertService = inject(AlertService);
    private readonly dialog = inject(MatDialog);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly locationLayoutPrintService = inject(LocationLayoutPrintService);
    @Input() set layout(layoutValue: ILayoutVersion) {
        this.currentLayout = layoutValue;
        this.currentSearch = null;
    }
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Input() highlightDetail: boolean;
    @Input() highlightPreview: boolean;

    @Output() viewModeChanged: EventEmitter<string> = new EventEmitter();
    @Output() layoutDetailsOpened: EventEmitter<void> = new EventEmitter();
    @Output() previewOpened: EventEmitter<void> = new EventEmitter();

    @ViewChild('fileInput') fileInput;
    @ViewChild('searchInput') set searchInput(search: ElementRef) {
        this.searchElement = search;
        if (this.searchElement) {
            this.handleSearchInput();
        }
    }
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    SELECTION_INCLUDES_CAD_FILES_TOOLTIP = SELECTION_INCLUDES_CAD_FILES_TOOLTIP;
    currentSearch: string;
    searchElement: ElementRef<any>;

    viewModeOptions: SelectItem[] = LOCATION_LAYOUT_VIEW_MODES;
    selectedViewMode: string;
    selectedFiles: ILayoutFile[];
    currentLayout: ILayoutVersion;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.setDefaultViewMode();
        this.listenToSelectedFilesChanges();
    }

    markSelectedFiles(): void {
        const body = {
            locationLayoutPackageId: this.getLayoutId(),
            fileIds: this.selectedFiles.map(file => file.id)
        };
        this.locationLayoutEditViewService.markFiles(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: () => {
                this.onSuccessMarkForDeletion();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.locationLayoutEditViewDataService.setFilesRefresh();
            },
            error: err => {
                if (err?.error?.message) {
                    this.onErrorMarkForDeletion(err.error.message);
                }
            }
        });
    }

    shareFiles(): void {
        const body = {
            ids: this.selectedFiles.map(file => file.id),
            isPackageLevel: false
        };

        blurActiveElementDeferred(() => {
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
        });
    }

    exportFiles(): void {
        const params = {
            fileIds: this.selectedFiles.map(file => file.id)
        };
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutEditViewService.exportFiles(params)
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
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    this.alertService.error(customErrorMessage?.message, null, null);
                })();
            }
        });
    }

    printFiles(): void {
        this.locationLayoutPrintService.printFiles(this.selectedFiles);
    }

    setDefaultViewMode(): void {
        this.selectedViewMode = DEFAULT_VIEW_MODE;
        this.onViewModeChange();
    }

    onViewModeChange(): void {
        this.viewModeChanged.next(this.selectedViewMode);
    }

    listenToSelectedFilesChanges(): void {
        this.locationLayoutEditViewDataService
            .getSelectedFiles()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.selectedFiles = resp;
            });
    }

    handleSearchInput(): void {
        fromEvent(this.searchElement.nativeElement, 'keyup')
            .pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.locationLayoutEditViewDataService.setCurrentSearch(this.currentSearch);
    }

    uploadFile(event): void {
        const file: File = event.target.files[0];

        const reader = new FileReader();
        reader.readAsDataURL(file);

        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                const body = {
                    content: reader.result.toString().split(',')[1],
                    mediaType: mime?.getType(file.name),
                    name: file.name,
                    description: file.name
                };
                const layoutId = this.getLayoutId();

                this.locationLayoutEditViewService.uploadFile(layoutId, body)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: () => {
                        this.parsingInProgressService.closeParsingInProgressDialog();
                        this.locationLayoutEditViewDataService.setFilesRefresh();
                        this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                        this.onSuccess();
                    },
                    error: (err) => {
                        this.parsingInProgressService.closeParsingInProgressDialog();
                        if (err?.error?.message) {
                            this.onError(err.error.message);
                        }
                    }
                });
                this.fileInput.nativeElement.value = '';
            };
        }
    }

    onSuccess(): void {
        const successMessage = 'The file was successfully saved!';
        this.alertService.success(successMessage, null, null);
    }

    onError(message: string): void {
        const errorMessage = 'The file could not be saved.';
        this.alertService.error(message || errorMessage, null, null);
    }

    getLayoutId(): number {
        return this.currentLayout.id;
    }

    openLayoutDetails(): void {
        this.layoutDetailsOpened.next();
    }

    openPreview(): void {
        this.previewOpened.next();
    }

    createNewLayout(): void {
        const params = {
            locationId: this.locationDetails.id
        };
        this.locationLayoutEditViewService
            .saveLocationLayout({}, params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                    this.onSuccessLayout();
                },
                error: (err) => {
                    if (err?.error?.message) {
                        this.onErrorLayout(err.error.message);
                    }
                }
            });
    }

    onSuccessLayout(): void {
        const successMessage = 'The layout was successfully saved!';
        this.alertService.success(successMessage, null, null);
    }

    onErrorLayout(errorMessage = 'The layout could not be created.'): void {
        this.alertService.error(errorMessage, null, null);
    }

    onSuccessMarkForDeletion(): void {
        const successMessage = 'File(s) successfully updated!';
        this.alertService.success(successMessage, null, null);
    }

    onErrorMarkForDeletion(errorMessage = 'File(s) could not be updated.'): void {
        this.alertService.error(errorMessage, null, null);
    }
}
