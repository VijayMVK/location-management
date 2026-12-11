import { Pipe, PipeTransform, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'dependentFieldTooltip',
    pure: true,
    standalone: true
})
export class DependentFieldTooltipPipe implements PipeTransform {
    private readonly companyFormService = inject(CompanyFormService);


    transform(
        field: CompanyAddEditFormField,
        requestData: ICompanyDetails,
        form: FormGroup,
        fields: CompanyAddEditFormField[]
    ): string | null {
        if (
            this.companyFormService.isFormInFinalStatus(requestData) &&
            !this.companyFormService.isEditableInFinalStatus(field)
        ) {
            return `${field.label} is not editable if the company is in a final status.`;
        }
        const hasParent = field.parentField;
        const parentCtrl = field.parentField ? form.controls[field.parentField] : null;
        const parentIsEmpty = hasParent && (!parentCtrl?.value || parentCtrl.value === '');
        const parentFieldMeta = fields.find(f => f.field === field.parentField);
        if (hasParent && parentIsEmpty && parentFieldMeta?.label) {
            return `First you will need to choose a ${parentFieldMeta.label}.`;
        }
        return null;
    }
}
