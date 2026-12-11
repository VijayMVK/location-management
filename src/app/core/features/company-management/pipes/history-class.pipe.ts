import { Pipe, PipeTransform, inject } from '@angular/core';
import { CompanyManagementHistoryDialogService } from 'app/core/features/company-management/services/company-management-history-dialog.service';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'historyClass',
    standalone: true,
})
export class HistoryClassPipe implements PipeTransform {
    private readonly companyManagementHistoryDialogService = inject(CompanyManagementHistoryDialogService);


    transform(field: CompanyAddEditFormField): string {
        return this.companyManagementHistoryDialogService.fieldSupportsHistory(field)
            ? 'history-tooltip'
            : 'invisible';
    }
}
