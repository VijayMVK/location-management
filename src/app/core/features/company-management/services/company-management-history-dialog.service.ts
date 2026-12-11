import { Injectable, inject } from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import {CompanyFormService} from 'app/core/features/company-management/services/company-form.service';
import {CompanyManagementHistoryDialogComponent} from '../components/company-management-history-dialog/company-management-history-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementHistoryDialogService {
    private readonly companyFormService = inject(CompanyFormService);


    fieldSupportsHistory(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isEditableInFinalStatus(field);
    }

    openHistoryPopUp(historyField: CompanyAddEditFormField, dialog: MatDialog, companyId: number, dialogWidth: string): void {
        dialog.open(CompanyManagementHistoryDialogComponent, {
            data: {
                selectedField: historyField,
                companyId
            },
            width: dialogWidth
        });
    }
}
