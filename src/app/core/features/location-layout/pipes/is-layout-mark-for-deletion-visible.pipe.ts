import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutMarkForDeletionVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutMarkForDeletionVisible',
    pure: true,
    standalone: true
})
export class IsLayoutMarkForDeletionVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, currentLayout: ILayoutVersion): boolean {
        return isLayoutMarkForDeletionVisible(isPageInEditMode, currentLayout, this.locationLayoutPermissionsService);
    }
}
