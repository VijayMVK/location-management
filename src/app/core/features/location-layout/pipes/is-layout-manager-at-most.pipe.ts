import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { isLayoutManagerAtMost } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutManagerAtMost',
    pure: true,
    standalone: true
})
export class IsLayoutManagerAtMostPipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(_value?: unknown): boolean {
        return isLayoutManagerAtMost(this.locationLayoutPermissionsService);
    }
}
