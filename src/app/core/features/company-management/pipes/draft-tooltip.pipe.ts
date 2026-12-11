import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'draftTooltip',
    standalone: true
})
export class DraftTooltipPipe implements PipeTransform {
    transform(form: FormGroup, mandatoryFields: string[], fields: CompanyAddEditFormField[]): string | null {
        const incompleteFields = mandatoryFields?.filter(field => form?.controls?.[field]?.hasValidator(Validators.required) && !form?.controls?.[field]?.value);
        if (incompleteFields?.length > 0 && fields) {
            const labels = incompleteFields?.map(f => fields?.find(field => field?.field === f)?.label)?.filter(label => !!label);
            return `Please make sure the following fields are filled in: ${labels.join(', ')}`;
        }
        return null;
    }
}
