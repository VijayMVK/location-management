import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutMenuOptionVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutMenuOptionVisible',
    pure: true,
    standalone: true
})
export class IsLayoutMenuOptionVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, layout: ILayoutVersion): boolean {
        return isLayoutMenuOptionVisible(isPageInEditMode, layout, this.locationLayoutPermissionsService);
    }
}
