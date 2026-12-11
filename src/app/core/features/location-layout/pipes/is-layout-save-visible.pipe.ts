import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutSaveVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutSaveVisible',
    pure: true,
    standalone: true
})
export class IsLayoutSaveVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, layoutDetails: ILayoutVersion): boolean {
        return isLayoutSaveVisible(isPageInEditMode, layoutDetails, this.locationLayoutPermissionsService);
    }
}
