import { Injectable, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementMandatoryService } from 'app/core/features/location-management/services/location-management-mandatory.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { HelperService } from 'app/core/services/helper.service';
import { MANDATORY_CORE_FIELDS_TO_SAVE_AS_DRAFT } from 'app/shared/constants/location-management-form-fields.constants';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Injectable()
export class MandatoryForDraftService {
  private readonly locationManagementMandatoryService = inject(LocationManagementMandatoryService);
  private readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);
  private readonly helperService = inject(HelperService);

  mandatoryForDraftFieldsAreCompleted(addEditForm: UntypedFormGroup, requestData: ILocationDetails, formErrors: IRowError[]): boolean {
    const mandatoryForDraftFields: string[] = this.getMandatoryForDraftFields(addEditForm, requestData);
    const coreFieldsCompleted = mandatoryForDraftFields.every(
        field =>
            addEditForm.controls[field] &&
            !addEditForm.controls[field].invalid &&
            (!!addEditForm.controls[field].value || (field === 'hybridFlag' && typeof addEditForm.controls[field].value === 'boolean')) &&
            (!formErrors?.length || !formErrors.map(err => err.fieldName).includes(field))
    );

    const wsrl3Group = addEditForm.get('wsrl3') as UntypedFormGroup;
    const wsrl3_1Valid = !LocationFormService.hasWsrl3RequiredError(
        wsrl3Group,
        this.locationManagementVisibilityService.wsrl3FieldsVisible
    );

    return coreFieldsCompleted && wsrl3_1Valid;
}

getMandatoryForDraftFields(addEditForm: UntypedFormGroup, requestData:ILocationDetails): string[] {
    const mandatoryForDraftFields: string[] = Array.from(MANDATORY_CORE_FIELDS_TO_SAVE_AS_DRAFT);

    const branchCtrl = addEditForm.get('branch');
    const backOfficeCtrl = addEditForm.get('backOffice');
    const locationStatusCtrl = addEditForm.get('locationStatus');

    if (!branchCtrl || !backOfficeCtrl || !locationStatusCtrl) {
        return [];
    }
    if (this.locationManagementMandatoryService.isBranchMandatory(branchCtrl, requestData)) {
        mandatoryForDraftFields.push('branch');
    }
    if (this.locationManagementMandatoryService.isBackOfficeMandatory(backOfficeCtrl, requestData)) {
        mandatoryForDraftFields.push('backOffice');
    }
    if (this.locationManagementVisibilityService.isStatusChangeReasonVisible(
        requestData,
        LocationFormService.isFormInFinalStatus(requestData)
    )) {
        mandatoryForDraftFields.push('locationStatusReason');
    }

    const locationStatus = this.helperService.getCode(locationStatusCtrl?.value);
    if (this.locationManagementVisibilityService.isReopeningDateMandatory(locationStatus, requestData)) {
        mandatoryForDraftFields.push('reopeningDate');
    }
    return mandatoryForDraftFields;
}
}
