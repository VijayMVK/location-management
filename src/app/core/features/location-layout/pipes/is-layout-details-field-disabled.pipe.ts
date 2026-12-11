import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isLayoutDetailsFieldDisabled } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutDetailsFieldDisabled',
    pure: true,
    standalone: true
})
export class IsLayoutDetailsFieldDisabledPipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(isPageInEditMode: boolean, layoutDetails: ILayoutVersion): boolean {
        return isLayoutDetailsFieldDisabled(isPageInEditMode, layoutDetails, this.locationLayoutPermissionsService);
    }
}
