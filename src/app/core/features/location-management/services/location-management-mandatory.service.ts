import { Injectable, inject } from '@angular/core';
import { AbstractControl, FormControl, UntypedFormGroup } from '@angular/forms';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { GROUPS_WITH_BACK_OFFICE_MANDATORY, GROUPS_WITH_BRANCH_MANDATORY, LOCATION_STATUSES_WITH_CLOSING_DATE_MANDATORY } from 'app/shared/constants/location-management-mandatory.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IMandatoryByBusinessType } from 'app/shared/models/mandatory-by-business-type.model';
import { IRegion } from 'app/shared/models/region.model';
import { LOCATION_STATUS_FIELD } from '../costants/location-management-form-sections/location-schedule-section';
import { LocationManagementVisibilityService } from './location-management-visibility.service';
@Injectable({
    providedIn: 'root'
})
export class LocationManagementMandatoryService {
    readonly helperService = inject(HelperService);
    readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);
    readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);

    isFieldMandatory(field: LocationAddEditFormField, reqData: ILocationDetails): boolean {
        if (field.mandatoryByBusinessType) {
            return this.isFieldMandatoryByBusinessType(field, reqData);
        }

        switch (typeof field.mandatory) {
            case 'boolean':
                return field.mandatory;
            case 'string':

                return this[field.mandatory](field.formControl, reqData);
            default:
                return false;
        }
    }

    isFieldMandatoryByBusinessType(field: LocationAddEditFormField, reqData: ILocationDetails): boolean {
        let addEditForm: UntypedFormGroup;
        if (field.fieldContainer) {
            addEditForm = field.formControl.parent.parent as UntypedFormGroup;
        } else {
            addEditForm = field.formControl.parent as UntypedFormGroup;
        }
        const businessType: string = addEditForm.get('businessType')?.value;
        const requestStatus: string = reqData.requestStatus;
        const mandatoryByBusinessTypeOptionsByStatus = field.mandatoryByBusinessType.filter(option => option.requestStatus === requestStatus);

        const regionCtrl: FormControl = addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;
        const erpTypeCtrl: FormControl = addEditForm.get('erpType') as FormControl;
        const erpTypeValue: string = erpTypeCtrl?.value;

        switch(field.field) {
            case 'securityZone':
                if (regionValue?.code !== 'RE3') {
                    return false;
                }
                break;
            case 'sapSiteGroupingRequired':
                return this.isSapSiteGroupingRequiredMandatory(addEditForm, mandatoryByBusinessTypeOptionsByStatus);
            case 'sapSiteCode':
                if (erpTypeValue !== 'SAP Corporate') {
                    return false;
                }
                break;
        }

        return this.decideMandatoryByBusinessType(businessType, mandatoryByBusinessTypeOptionsByStatus);
    }

    private isSapSiteGroupingRequiredMandatory(addEditForm: UntypedFormGroup, mandatoryByBusinessTypeOptionsByStatus: IMandatoryByBusinessType[]): boolean {
        const erpTypeValue: string = addEditForm.get('erpType')?.value;
        const businessType: string = addEditForm.get('businessType')?.value;
        if (erpTypeValue !== 'SAP Corporate') {
            return false;
        }
        const hybridFlagCtrl: FormControl = addEditForm.get('hybridFlag') as FormControl;
        const hybridFlagValue: boolean = hybridFlagCtrl?.value;
        if (hybridFlagValue) {
            return this.decideMandatoryByBusinessType(BUSINESS_TYPE.HYBRID, mandatoryByBusinessTypeOptionsByStatus);
        } else {
            return this.decideMandatoryByBusinessType(businessType, mandatoryByBusinessTypeOptionsByStatus);
        }
    }

    private decideMandatoryByBusinessType(businessType: string, mandatoryByBusinessTypeOptionsByStatus: IMandatoryByBusinessType[]) {
        switch (businessType) {
            case BUSINESS_TYPE.FB:
                return mandatoryByBusinessTypeOptionsByStatus.some(option => !!option.fb);
            case BUSINESS_TYPE.RETAIL:
                return mandatoryByBusinessTypeOptionsByStatus.some(option => !!option.retail);
            case BUSINESS_TYPE.HYBRID:
                return mandatoryByBusinessTypeOptionsByStatus.some(option => !!option.hybrid);
            default:
                return false;
        }
    }

    isClosingDateMandatory(closingDateCtrl: AbstractControl, reqData?: ILocationDetails): boolean {
        const locationStatusCtrl = closingDateCtrl.parent.controls[LOCATION_STATUS_FIELD];
        const locationStatusCode = this.helperService.getCode(locationStatusCtrl.value);

        return !locationStatusCode || LOCATION_STATUSES_WITH_CLOSING_DATE_MANDATORY.includes(locationStatusCode);
    }

    isReopeningDateMandatory(ReopeningDateCtrl?: AbstractControl, reqData?: ILocationDetails): boolean {
        const locationStatusCtrl = ReopeningDateCtrl.parent.controls[LOCATION_STATUS_FIELD];
        const locationStatusCode = this.helperService.getCode(locationStatusCtrl.value);

        return !locationStatusCode || this.locationManagementVisibilityService.isReopeningDateMandatory(locationStatusCode, reqData);
    }

    isBranchMandatory(branchCtrl: AbstractControl, reqData?: ILocationDetails): boolean {
        const groupCtrl = branchCtrl.parent.get('group');

        return GROUPS_WITH_BRANCH_MANDATORY.includes(groupCtrl?.value);
    }

    isBackOfficeMandatory(backOfficeCtrl: AbstractControl, reqData?: ILocationDetails): boolean {
        const groupCtrl = backOfficeCtrl.parent.get('group');

        return GROUPS_WITH_BACK_OFFICE_MANDATORY.includes(groupCtrl?.value);
    }

    isWsrl31Mandatory(wsrl31Ctrl: AbstractControl, reqData?: ILocationDetails): boolean {
        return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR
            && !!this.locationManagementVisibilityService.wsrl3FieldsVisible;
    }
}
