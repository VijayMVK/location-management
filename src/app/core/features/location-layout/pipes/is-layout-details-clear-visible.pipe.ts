import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutDetailsClearVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutDetailsClearVisible',
    pure: true,
    standalone: true
})
export class IsLayoutDetailsClearVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(fieldValue: unknown, isPageInEditMode: boolean, layoutDetails: ILayoutVersion): boolean {
        return isLayoutDetailsClearVisible(
            fieldValue,
            isPageInEditMode,
            layoutDetails,
            this.locationLayoutPermissionsService
        );
    }
}
