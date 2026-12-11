import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutRequestForApprovalVisible } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutRequestForApprovalVisible',
    pure: true,
    standalone: true
})
export class IsLayoutRequestForApprovalVisiblePipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(hasFiles: boolean, isPageInEditMode: boolean, currentLayout: ILayoutVersion): boolean {
        return isLayoutRequestForApprovalVisible(
            hasFiles,
            isPageInEditMode,
            currentLayout,
            this.locationLayoutPermissionsService
        );
    }
}
