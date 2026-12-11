import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { IManagementOperation } from 'app/core/features/configuration/operations/models/operation-management.model';

@Pipe({
    name: 'isFieldDisabledOperations',
    pure: true,
    standalone: true,
})
export class IsFieldDisabledOperations implements PipeTransform {
    transform(fieldName: string, addEditForm: UntypedFormGroup, requestData: IManagementOperation): boolean {
        if (fieldName === 'transitLocations') {
            return !requestData?.country;
        } else {
            return addEditForm.controls?.[fieldName]?.disabled ?? false;
        }
    }
}
