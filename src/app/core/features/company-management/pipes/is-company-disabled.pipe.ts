import { Pipe, PipeTransform, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompanyManagementEditabilityService } from 'app/core/features/company-management/services/company-management-editability.service';
import { CompanyManagementFormData } from 'app/core/features/company-management/components/company-management-add-edit/company-management-add-edit.data';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';

@Pipe({
    name: 'isCompanyDisabled',
    pure: true,
    standalone: true
})
export class IsCompanyDisabledPipe implements PipeTransform {
    private readonly companyFormService = inject(CompanyFormService);
    private readonly companyManagementEditabilityService = inject(CompanyManagementEditabilityService);


    transform(
        field: CompanyAddEditFormField,
        requestData: ICompanyDetails,
        form: FormGroup,
        companyManagementFormData: CompanyManagementFormData
    ): boolean {
        if (
            this.companyFormService.isFormInFinalStatus(requestData) &&
            !this.companyFormService.isEditableInFinalStatus(field)
        ) {
            return true;
        }

        if (field?.alwaysDisabled) {
            return true;
        }

        if (field?.parentField) {
            const parentCtrl = form.controls[field.parentField];
            if (!parentCtrl?.value) {
                return true;
            }
        }
        if (
            ['region', 'subregion', 'businessUnit'].includes(field?.field) &&
            field?.options &&
            companyManagementFormData[field.options]?.length === 1
        ) {
            return true;
        }
        if (field?.field === 'group') {
            return !this.companyManagementEditabilityService.isGroupEditable(requestData);
        }
        if (field?.field === 'reportingActiveStatus') {
            return !this.companyManagementEditabilityService.isReportingActiveStatusEditable();
        }
        return false;
    }
}
