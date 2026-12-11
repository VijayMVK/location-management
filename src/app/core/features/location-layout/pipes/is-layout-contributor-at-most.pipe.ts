import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { isLayoutContributorAtMost } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutContributorAtMost',
    pure: true,
    standalone: true
})
export class IsLayoutContributorAtMostPipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(_value?: unknown): boolean {
        return isLayoutContributorAtMost(this.locationLayoutPermissionsService);
    }
}
