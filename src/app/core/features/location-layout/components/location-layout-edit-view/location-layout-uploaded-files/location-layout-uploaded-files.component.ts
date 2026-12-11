import { Component, Input, inject } from '@angular/core';
import { LIST_MODE_VALUE, THUMBNAIL_MODE_VALUE } from 'app/core/features/location-layout/constants/location-layout-view-mode.constants';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutListViewComponent } from '../location-layout-list-view/location-layout-list-view.component';
import { LocationLayoutThumbnailViewComponent } from '../location-layout-thumbnail-view/location-layout-thumbnail-view.component';

@Component({
    selector: 'jhi-location-layout-uploaded-files',
    templateUrl: './location-layout-uploaded-files.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [LocationLayoutListViewComponent, LocationLayoutThumbnailViewComponent]
})
export class LocationLayoutUploadedFilesComponent {
    private readonly locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);

    @Input() viewMode: string;
    @Input() selectedLayout: ILayoutVersion;
    @Input() isPageInEditMode: boolean;

    LIST_MODE_VALUE = LIST_MODE_VALUE;
    THUMBNAIL_MODE_VALUE = THUMBNAIL_MODE_VALUE;

    receiveSelectedFiles($event: ILayoutFile[]): void {
        this.locationLayoutEditViewDataService.setSelectedFiles($event);
    }
}
