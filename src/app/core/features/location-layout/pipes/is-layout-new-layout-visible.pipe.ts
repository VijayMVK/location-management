import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutNewLayoutVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutNewLayoutVisible',
    pure: true,
    standalone: true
})
export class IsLayoutNewLayoutVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, currentLayout: ILayoutVersion): boolean {
        return isLayoutNewLayoutVisible(isPageInEditMode, currentLayout, this.locationLayoutPermissionsService);
    }
}
