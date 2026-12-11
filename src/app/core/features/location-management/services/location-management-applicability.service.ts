import { Injectable, inject } from '@angular/core';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ICountry } from 'app/shared/models/country.model';
import { HelperService } from 'app/core/services/helper.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import {
    LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE,
    LOCATION_TYPES_WITH_DISTRIBUTION_CENTER,
    LOCATION_TYPES_WITH_LOCATION_BRAND,
    ERP_TYPES_WITH_SAP_SITE_GROUPING_REQUIRED
} from 'app/shared/constants/location-management-applicability.constants';
import { BUSINESS_TYPE, LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { LocationManagementOptionsEditabilityService } from './location-management-options-editability.service';
import { LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE, LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE, SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE, SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE, SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE } from 'app/shared/constants/location-management-visibility.constants';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { DUFRY_GROUP, REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { IBranch } from 'app/shared/models/branch.model';
import { LOCATION_STATUS_FIELD } from '../costants/location-management-form-sections/location-schedule-section';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementApplicabilityService {
    private readonly locationManagementOptionsEditabilityService = inject(LocationManagementOptionsEditabilityService);
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly helperService = inject(HelperService);


    isFieldApplicable(field: LocationAddEditFormField, requestData: ILocationDetails, addEditForm?: UntypedFormGroup): boolean {
        switch (field.field) {
            case 'branch':
                return this.isBranchApplicable(requestData, addEditForm);
            case 'backOffice':
                return this.isBranchApplicable(requestData, addEditForm);
            case 'isDistributionCenter':
                return this.isDistributionCenterApplicable(requestData);
            case 'hudsonConcept':
                return this.isHudsonConceptApplicable(requestData);
            case 'terminal':
                return this.isTerminalApplicable(requestData);
            case LOCATION_STATUS_FIELD:
                return this.isLocationStatusApplicable(requestData);
            case 'openingDate':
                return this.isOpeningDateApplicable(requestData);
            case 'closingDate':
                return this.isClosingDateApplicable(requestData);
            case 'temporaryClosingDate':
                return this.isTemporaryClosingDateApplicable(requestData);
            case 'businessType':
                return this.isBusinessTypeApplicable(requestData);
            case 'businessTypeLvl2':
                return this.isBusinessTypeLevel2Applicable(requestData, addEditForm);
            case 'securityZone':
                return this.isSecurityZoneApplicable(requestData, addEditForm);
            case 'serviceFormat':
                return this.isServiceFormatApplicable(requestData);
            case 'kitchenConcept':
                return this.isKitchenConceptApplicable(requestData);
            case 'locationBrand':
                return this.isLocationBrandApplicable(requestData);
            case 'avoltaBrand':
                return this.isAvoltaBrandApplicable(requestData);
            case 'avoltaFbBrand':
                return this.isAvoltaFbBrandApplicable(requestData);
            case 'retailMonoBrand':
                return this.isRetailMonoBrandApplicable(requestData);
            case 'fbMonoBrand':
                return this.isFbMonoBrandApplicable(requestData);
            case 'multiBrand':
                return this.isMultiBrandApplicable(requestData);
            case 'fbMultiBrand':
                return this.isFbMultiBrandApplicable(requestData);
            case 'contractEndDate':
                return this.isContractEndDateApplicable(requestData);
            case 'isFranchise':
                return this.isFranchiseApplicable(requestData);
            case 'localStoreCodeFB':
                return this.isLocalStoreCodeFBApplicable(requestData, addEditForm);
            case 'sapSiteGroupingRequired':
                return this.isSapSiteGroupingRequiredApplicable(requestData);
            case 'wsrl1':
                return this.isWsrl1Applicable(requestData);
            case 'wsrl2':
                return this.isWsrl2Applicable(requestData);
        }
        return true;
    }

    isBranchApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const group: string = addEditForm?.get('group')?.value ?? requestData.groupName;
        const country: ICountry = addEditForm?.get('country')?.value ?? requestData.country;
        const requestStatus: string = requestData.requestStatus;
        return !!country && !!group && (
            (group !== DUFRY_GROUP) || ( group === DUFRY_GROUP && [undefined, REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL].includes(requestStatus))
        );
    }

    isBusinessTypeLevel2Applicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const businessType: string = addEditForm?.get('businessType')?.value ?? requestData.businessType;
        if (!businessType) {
            return false;
        }
        if (requestData.requestStatus === REQUEST_STATUS.SUBMITTED) {
            return this.isSupervisor();
        }
        return true;
    }

    isBackOfficeApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const group: string = addEditForm?.get('group')?.value ?? requestData.groupName;
        const branch: IBranch = addEditForm?.get('branch')?.value ?? requestData.branch;
        const requestStatus: string = requestData.requestStatus;
        return !!branch && !!group && (
            (group !== DUFRY_GROUP) || ( group === DUFRY_GROUP && [undefined, REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL].includes(requestStatus))
        );
    }

    isHybridFlagApplicable(requestData: ILocationDetails): boolean {
        if (requestData.requestStatus === REQUEST_STATUS.SUBMITTED) {
            return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
        }
        return true;
    }

    isHybridTypeApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const hybridFlag: string = addEditForm?.get('hybridFlag')?.value;
        return hybridFlag && this.isHybridFlagApplicable(requestData);
    }

    isDistributionCenterApplicable(requestData: ILocationDetails): boolean {
        const locationTypeValue = requestData.locationType;
        return LOCATION_TYPES_WITH_DISTRIBUTION_CENTER.includes(locationTypeValue);
    }

    isHudsonConceptApplicable(requestData: ILocationDetails): boolean {
        const shopTypeValue = this.helperService.getCode(requestData.shopType);
        return shopTypeValue && SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE.includes(shopTypeValue);
    }

    isTerminalApplicable(requestData: ILocationDetails): boolean {
        return !!requestData?.airport;
    }

    isLocationStatusApplicable(requestData: ILocationDetails): boolean {
        const options = Object.keys(LOCATION_STATUS);
        if (this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR) {
            return true;
        }
        return options.some((option: string) => {
            const optionObject = LOCATION_STATUS[option];
            return !this.locationManagementOptionsEditabilityService.isLocationStatusOptionDisabled(requestData, optionObject);
        });
    }

    isOpeningDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);

        if (!locationStatus) {
            return true;
        }
        switch (locationStatus) {
            case LOCATION_STATUS.CLOSED:
                return false;
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return false;
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return false;
            case LOCATION_STATUS.PLANNED:
                return false;
            default:
                return true;
        }
    }

    isClosingDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);

        if (!locationStatus) {
            return true;
        }

        switch (locationStatus) {
            case LOCATION_STATUS.PLANNED:
                return this.isOpeningDateSet(requestData);
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return false;
            case LOCATION_STATUS.EVENT_SHOP:
                return this.isOpeningDateSet(requestData);
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return false;
            case LOCATION_STATUS.OPEN:
                return false;
            default:
                return true;
        }
    }

    isTemporaryClosingDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);
        return locationStatus && LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE.includes(locationStatus);
    }

    private isOpeningDateSet(requestData: ILocationDetails): boolean {
        return !!requestData.openingDate;
    }

    isBusinessTypeApplicable(requestData: ILocationDetails): boolean {
        return !requestData.alreadyInSubmitStatus;
    }

    isServiceFormatApplicable(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE.includes(shopType);
    }

    isKitchenConceptApplicable(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE.includes(shopType);
    }

    isLocationBrandApplicable(reqData: ILocationDetails): boolean {
        const locationType = reqData.locationType;
        const businessType = reqData.businessType;
        return !!locationType && LOCATION_TYPES_WITH_LOCATION_BRAND.includes(locationType) && !!businessType;
    }

    isAvoltaBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE.includes(locationBrand);
    }

    isAvoltaFbBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE.includes(locationBrand);
    }

    isRetailMonoBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isFbMonoBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isMultiBrandApplicable(requestData: ILocationDetails): boolean {
        const locationBrandValue = requestData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isFbMultiBrandApplicable(requestData: ILocationDetails): boolean {
        const locationBrandValue = requestData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isSapSiteGroupingRequiredApplicable(req: ILocationDetails): boolean {
        const erpType: string = req.erpType;
        return !!erpType && ERP_TYPES_WITH_SAP_SITE_GROUPING_REQUIRED.includes(erpType);
    }

    isContractEndDateApplicable(reqData: ILocationDetails) {
        return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
    }

    isFranchiseApplicable(reqData: ILocationDetails): boolean {
        const businessType = reqData.businessType;
        return !!businessType && businessType !== BUSINESS_TYPE.RETAIL;
    }

    isLocalStoreCodeFBApplicable(reqData: ILocationDetails, addEditForm?: UntypedFormGroup): boolean {
        const regionCode = addEditForm?.get('region')?.value?.code ?? reqData?.region?.code;
        const businessType = addEditForm?.get('businessType')?.value ?? reqData?.businessType;
        const isNorthAmerica = regionCode?.toUpperCase() === 'RE3';
        return (isNorthAmerica ? true : businessType === BUSINESS_TYPE.FB) || reqData?.fixedAttributes?.includes('localStoreCodeFB');
    }

    isWsrl1Applicable(requestData: ILocationDetails): boolean {
        return this.isSupervisor();
    }

    isWsrl2Applicable(requestData: ILocationDetails): boolean {
        return this.isSupervisor();
    }

    isSupervisor(): boolean {
        return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
    }

    isSecurityZoneEditable(requestData: ILocationDetails): boolean {
        return this.isSupervisor() || !requestData.alreadyInSubmitStatus;
    }

    isGlobalNameEditable(requestData: ILocationDetails): boolean {
        return this.isSupervisor() || !(requestData?.alreadyInSubmitStatus || requestData?.requestStatus === REQUEST_STATUS.NEW_PENDING_APPROVAL);
    }

    isSecurityZoneApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const terminalPassengerTypeCtrl: FormControl = addEditForm?.get('terminalPassengerType') as FormControl;
        return (
            (!!terminalPassengerTypeCtrl?.value || !!requestData.terminalPassengerType) &&
            this.isTransitLocationTypeAirport(requestData) &&
            this.isSecurityZoneEditable(requestData)
        );
    }

    private isTransitLocationTypeAirport(requestData: ILocationDetails): boolean {
        const transitLocation = requestData?.airport;
        return transitLocation?.type?.name === 'Airport';
    }
}
