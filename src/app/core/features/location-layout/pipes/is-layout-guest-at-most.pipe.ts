import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { isLayoutGuestAtMost } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutGuestAtMost',
    pure: true,
    standalone: true
})
export class IsLayoutGuestAtMostPipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(_value?: unknown): boolean {
        return isLayoutGuestAtMost(this.locationLayoutPermissionsService);
    }
}
