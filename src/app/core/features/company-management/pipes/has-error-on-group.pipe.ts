import { Pipe, PipeTransform, inject } from '@angular/core';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Pipe({
    name: 'hasErrorOnGroup',
    pure: true
})
export class HasErrorOnGroupPipe implements PipeTransform {
    private readonly companyFormService = inject(CompanyFormService);


    transform(sectionName: string, sections: CompanyFormSection[], formErrors: IRowError[]): boolean {
        return this.companyFormService.hasErrorOnGroup(sectionName, sections, formErrors);
    }
}
