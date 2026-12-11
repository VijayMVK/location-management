import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutUploadVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutUploadVisible',
    pure: true,
    standalone: true
})
export class IsLayoutUploadVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, currentLayout: ILayoutVersion): boolean {
        return isLayoutUploadVisible(isPageInEditMode, currentLayout, this.locationLayoutPermissionsService);
    }
}
