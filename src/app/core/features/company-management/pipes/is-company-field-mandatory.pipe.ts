import { Pipe, PipeTransform, inject } from '@angular/core';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'isCompanyFieldMandatory',
    pure: true,
    standalone: true
})
export class IsCompanyFieldMandatoryPipe implements PipeTransform {
    private readonly companyFormService = inject(CompanyFormService);


    transform(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isFieldMandatory(field);
    }
}
