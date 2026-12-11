import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { hasLayoutApprovalAccess } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'hasLayoutApprovalAccess',
    pure: true,
    standalone: true
})
export class HasLayoutApprovalAccessPipe implements PipeTransform {
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);

    transform(_value?: unknown): boolean {
        return hasLayoutApprovalAccess(this.locationLayoutPermissionsService);
    }
}
