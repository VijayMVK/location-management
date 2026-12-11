import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocationManagementHistoryDialogService } from 'app/core/features/location-management/services/location-management-history-dialog.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'locationHistoryClass',
    pure: true,
    standalone: true
})
export class LocationHistoryClassPipe implements PipeTransform {
    private readonly locationManagementHistoryDialogService = inject(LocationManagementHistoryDialogService);

    transform(field: LocationAddEditFormField): string {
        return this.locationManagementHistoryDialogService.historyClass(field);
    }
}
