import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ILayoutVersion, LayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { LocationLayoutEditViewDataService } from './location-layout-edit-view-data.service';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { isArchiveVersionsNodeSelected } from 'app/core/features/location-layout/pipes/layout-pipes.utils';
import { MatDrawerContainer, MatDrawer, MatDrawerContent } from '@angular/material/sidenav';
import { LocationLayoutNavigationSummaryComponent } from './location-layout-navigation-summary/location-layout-navigation-summary.component';
import { LocationLayoutVersionsTreeComponent } from './location-layout-versions-tree/location-layout-versions-tree.component';
import { MatMiniFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { LocationLayoutHeaderBarComponent } from './location-layout-header-bar/location-layout-header-bar.component';
import { LocationLayoutActionBarComponent } from './location-layout-action-bar/location-layout-action-bar.component';
import { LocationLayoutDetailsComponent } from './location-layout-details/location-layout-details.component';
import { NgClass } from '@angular/common';
import { LocationLayoutUploadedFilesComponent } from './location-layout-uploaded-files/location-layout-uploaded-files.component';
import { LocationLayoutFileDetailsComponent } from './location-layout-file-details/location-layout-file-details.component';
import { LocationLayoutPreviewComponent } from './location-layout-preview/location-layout-preview.component';
import { LocationLayoutArchivedVersionsComponent } from './location-layout-archived-versions/location-layout-archived-versions.component';

@Component({
    selector: 'jhi-location-layout-edit-view',
    templateUrl: './location-layout-edit-view.component.html',
    styleUrls: ['../../location-layout.scss'],
    standalone: true,
    imports: [MatDrawerContainer, MatDrawer, LocationLayoutNavigationSummaryComponent, LocationLayoutVersionsTreeComponent, MatDrawerContent, MatMiniFabButton, MatIcon, JhiAlertComponent, LocationLayoutHeaderBarComponent, LocationLayoutActionBarComponent, LocationLayoutDetailsComponent, NgClass, LocationLayoutUploadedFilesComponent, LocationLayoutFileDetailsComponent, LocationLayoutPreviewComponent, LocationLayoutArchivedVersionsComponent, IsArchiveVersionsNodeSelectedPipe]
})
export class LocationLayoutEditViewComponent implements OnInit {
    private readonly router = inject(Router);
    private readonly activatedRoute = inject(ActivatedRoute);
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);
    locationId: number;
    fileDetails: ILayoutFile;
    locationDetails: ILocationDetails;
    layoutDetailsOpened: boolean;
    previewOpened: boolean;
    viewMode: string;
    selectedLayout: ILayoutVersion;
    updatableSelectedLayout: ILayoutVersion;
    // updatableLayout's purpose is to keep a shallow copy of the original object.
    // A copy which can be modified freely without losing original data, a copy that when compared against,
    // reflects the validity of the data saved in the DB, not necessarily the altered data.
    // Exactly the fix that suits current needs.
    archivedLayout: ILayoutVersion = new LayoutVersion(ARCHIVE_VERSIONS_NODE_NAME);
    layouts: ILayoutVersion[] = [];
    isPageInEditMode: boolean;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.extractIdFromNavigation();
        this.extractPageModeFromNavigation();
        this.listenToFileDetailChanges();
        this.listenToLayoutChanges();
    }

    private extractIdFromNavigation(): void {
        this.activatedRoute.params
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: { id: number }) => {
                if (!!resp && !!resp.id) {
                    this.locationId = resp.id;
                    this.getLocationDetails();
                }
            });
    }

    private extractPageModeFromNavigation(): void {
        this.isPageInEditMode = this.router.url.includes('edit');
    }

    listenToFileDetailChanges(): void {
        this.locationLayoutEditViewDataService
            .getFileDetails()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((file: ILayoutFile) => {
                this.getFileDetails(file);
            });
    }

    listenToLayoutChanges(): void {
        this.locationLayoutEditViewDataService
            .getLayouts()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((layouts: ILayoutVersion[]) => {
                this.layouts = layouts;
            });
    }

    getFileDetails(fileDetails: ILayoutFile): void {
        this.fileDetails = fileDetails;
        this.previewOpened = false;
    }

    closeFileDetails() {
        this.fileDetails = null;
    }

    private getLocationDetails(): void {
        this.locationManagementAddEditService.getLocationDetails(this.locationId)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: ILocationDetails) => {
                this.locationDetails = resp;
            });
    }

    receiveSelectedLayout($event: ILayoutVersion): void {
        this.selectedLayout = $event;
        this.updateSelectedLayoutCopy();
        this.closeFileDetails();
        if (isArchiveVersionsNodeSelected(this.selectedLayout)) {
            this.layoutDetailsOpened = false;
            this.previewOpened = false;
        }
    }

    receiveViewMode($event: string): void {
        this.viewMode = $event;
    }

    updateSelectedLayout(selectedLayout: ILayoutVersion): void {
        this.selectedLayout = selectedLayout;
        this.updateSelectedLayoutCopy();
    }

    openLayoutDetails(layoutVersion?: ILayoutVersion): void {
        if (!!layoutVersion && isArchiveVersionsNodeSelected(this.selectedLayout)) {
            const archivedLayout = this.layouts.find(layout => layout.id === layoutVersion.id) || {};
            this.archivedLayout = Object.assign(archivedLayout, layoutVersion);
            this.layoutDetailsOpened = true;
        } else {
            this.layoutDetailsOpened = !this.layoutDetailsOpened;
        }
    }

    closeLayoutDetails(): void {
        this.layoutDetailsOpened = false;
    }

    openPreview(): void {
        this.previewOpened = !this.previewOpened;
        if (this.previewOpened) {
            this.fileDetails = null;
        }
    }

    updateSelectedLayoutCopy(): void {
        this.updatableSelectedLayout = { ...this.selectedLayout };
    }
}