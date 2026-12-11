import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILayoutVersion, LayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from 'app/core/services/alert.service';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TreeModule } from 'primeng/tree';

@Component({
    selector: 'jhi-location-layout-versions-tree',
    templateUrl: './location-layout-versions-tree.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [TreeModule]
})
export class LocationLayoutVersionsTreeComponent implements OnInit {
    private readonly locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly alertService = inject(AlertService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);

    @Input() locationDetails: ILocationDetails;
    @Output() layoutSelected: EventEmitter<ILayoutVersion> = new EventEmitter();

    treeLayouts: TreeNode[] = [];
    selectedLayout: TreeNode;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToVersionTreeRefresh();
        this.listenToFilesRefresh();
        this.getLocationLayouts();
    }

    listenToFilesRefresh(): void {
        this.locationLayoutEditViewDataService
            .getFilesRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.getLocationLayouts());
    }

    listenToVersionTreeRefresh(): void {
        this.locationLayoutEditViewDataService
            .getVersionsTreeRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getLocationLayouts();
            });
    }

    getLocationLayouts(): void {
        const params = {
            locationId: this.locationDetails.id
        };
    
        this.locationLayoutEditViewService.getLocationLayouts(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.setTreeAccordingToLayouts(resp.body);
                this.locationLayoutEditViewDataService.setLayouts(resp.body);
            },
            error: (error: HttpErrorResponse) => {
                if (error?.error?.message) {
                    this.alertService.error(error.error.message, null, null);
                }
            }
        });
    }    

    setTreeAccordingToLayouts(layouts: ILayoutVersion[]): void {
        this.treeLayouts = [];
        this.setTreeCurrentVersion(layouts);
        this.setTreePreviousVersions(layouts);
    }

    private setTreeCurrentVersion(layouts: ILayoutVersion[]): void {
        const currentVersion: ILayoutVersion = layouts.find(layout => !layout.endDate);

        this.treeLayouts.push({
            label: 'Location Layout',
            expandedIcon: 'pi pi-folder-open',
            collapsedIcon: 'pi pi-folder',
            selectable: false,
            expanded: true,
            children: [
                {
                    label: 'Current',
                    expandedIcon: 'pi pi-folder-open',
                    collapsedIcon: 'pi pi-folder',
                    selectable: !currentVersion,
                    expanded: true,
                    children: currentVersion ? [this.mapCurrentVersionToTreeNode(currentVersion)] : null
                }
            ]
        });

        this.preselectCurrentVersion(currentVersion);
    }

    private preselectCurrentVersion(currentVersion: ILayoutVersion): void {
        if (currentVersion) {
            this.selectedLayout = this.treeLayouts[0].children[0].children[0];
            this.layoutSelected.next(this.selectedLayout.data);
        } else {
            this.selectedLayout = this.treeLayouts[0].children[0];
        }
    }

    private mapCurrentVersionToTreeNode(currentVersion: ILayoutVersion): TreeNode {
        const currentNode = {
            label: currentVersion.versionName,
            data: currentVersion,
            icon: 'pi pi-file'
        };
        return currentNode;
    }

    private setTreePreviousVersions(layouts: ILayoutVersion[]): void {
        const previousVersions: ILayoutVersion[] = layouts
            .filter(layout => !!layout.endDate)
            .sort((l1: ILayoutVersion, l2: ILayoutVersion) => l2.id - l1.id);

        this.treeLayouts.push({
            label: ARCHIVE_VERSIONS_NODE_NAME,
            expandedIcon: 'pi pi-folder-open',
            collapsedIcon: 'pi pi-folder',
            selectable: true,
            expanded: true,
            children: previousVersions.map(version => this.mapPreviousVersionToTreeNode(version))
        });
    }

    private mapPreviousVersionToTreeNode(version: ILayoutVersion): TreeNode {
        return {
            label: version.versionName,
            data: version,
            icon: 'pi pi-file'
        };
    }

    onNodeSelect(): void {
        setTimeout(() => {
            if (this.selectedLayout.label === ARCHIVE_VERSIONS_NODE_NAME) {
                this.layoutSelected.next(new LayoutVersion(ARCHIVE_VERSIONS_NODE_NAME));
            } else {
                this.layoutSelected.next(this.selectedLayout.data);
            }
        });
    }
}
