import { TestBed } from '@angular/core/testing';
import { LocationManagementApplicabilityService } from './location-management-applicability.service';
import { LocationManagementOptionsEditabilityService } from './location-management-options-editability.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { BUSINESS_TYPE, LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { FormControl, FormGroup, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationManagementApplicabilityService', () => {
    let service: LocationManagementApplicabilityService;
    let optionsEditabilityServiceMock: jest.Mocked<LocationManagementOptionsEditabilityService>;
    let permissionsServiceMock: jest.Mocked<LocationManagementPermissionsService>;
    let helperServiceMock: jest.Mocked<HelperService>;

    beforeEach(() => {
        optionsEditabilityServiceMock = {
            isLocationStatusOptionDisabled: jest.fn(),
        } as unknown as jest.Mocked<LocationManagementOptionsEditabilityService>;

        permissionsServiceMock = {
            getMostPermissiveRoleAvailable: jest.fn(),
        } as unknown as jest.Mocked<LocationManagementPermissionsService>;

        helperServiceMock = {
            getCode: jest.fn(),
        } as unknown as jest.Mocked<HelperService>;

        TestBed.configureTestingModule({
            providers: [
                LocationManagementApplicabilityService,
                { provide: LocationManagementOptionsEditabilityService, useValue: optionsEditabilityServiceMock },
                { provide: LocationManagementPermissionsService, useValue: permissionsServiceMock },
                { provide: HelperService, useValue: helperServiceMock }
            ]
        });

        service = TestBed.inject(LocationManagementApplicabilityService);
    });

    describe('isBusinessTypeApplicable', () => {
        it('should return false if location has already in submit status true', () => {
            const requestData = {alreadyInSubmitStatus: true} as ILocationDetails;

            const result = service.isBusinessTypeApplicable(requestData);

            expect(result).toBe(false);
        });

        it('should return true if location has already in submit status false', () => {
            const requestData = {alreadyInSubmitStatus: false} as ILocationDetails;

            const result = service.isBusinessTypeApplicable(requestData);

            expect(result).toBe(true);
        });
    });

    describe('isGlobalNameEditable', () => {
        it('should return true when user is supervisor', () => {
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);

            const result = service.isGlobalNameEditable(requestData);

            expect(result).toBe(true);
        });

        it('should return false when location was already submitted and user is not supervisor', () => {
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);

            const result = service.isGlobalNameEditable(requestData);

            expect(result).toBe(false);
        });

        it('should return true when location was not already submitted and user is not supervisor', () => {
            const requestData = { alreadyInSubmitStatus: false } as ILocationDetails;
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);

            const result = service.isGlobalNameEditable(requestData);

            expect(result).toBe(true);
        });
    });

    describe('isHybridFlagApplicable', () => {
        it('should return true if requestStatus is SUBMITTED and user is a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'getMostPermissiveRoleAvailable').mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should return false if requestStatus is SUBMITTED and user is not a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'getMostPermissiveRoleAvailable').mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(false);
        });

        it('should return true if requestStatus is not SUBMITTED', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(true);
        });
    });

    describe('isHybridTypeApplicable', () => {
        it('should return true if hybridFlag is boolean and hybridFlag is applicable', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                hybridFlag: new UntypedFormControl(true)
            });
            jest.spyOn(service, 'isHybridFlagApplicable').mockReturnValue(true);

            const result = service.isHybridTypeApplicable(requestData, form);
            expect(result).toBe(true);
        });

        it('should return false if hybridFlag is boolean but hybridFlag is not applicable', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                hybridFlag: new UntypedFormControl(false)
            });
            jest.spyOn(service, 'isHybridFlagApplicable').mockReturnValue(false);

            const result = service.isHybridTypeApplicable(requestData, form);
            expect(result).toBe(false);
        });
    });

    describe('isFieldApplicable', () => {
        it('should return false if the businessType field is not applicable and no additional flags provided', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(false);
            const result = service.isFieldApplicable(field, requestData);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData);
            expect(result).toBe(false);
        });

        it('should return true if businessType field is applicable and no additional flags provided', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = { alreadyInSubmitStatus: false} as ILocationDetails;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(true);
            const result = service.isFieldApplicable(field, requestData);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData);
            expect(result).toBe(true);
        });

        it('should return true for terminal field if airport is provided', () => {
            const requestData = { airport: 'JFK' } as ILocationDetails;
            const field = { field: 'terminal' } as LocationAddEditFormField;
            expect(service.isFieldApplicable(field, requestData)).toBe(true);
        });

        it('should return false for openingDate if locationStatus is CLOSED', () => {
            const requestData = { locationStatus: LOCATION_STATUS.CLOSED } as ILocationDetails;
            helperServiceMock.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
            const field = { field: 'openingDate' } as LocationAddEditFormField;
            const result = service.isFieldApplicable(field, requestData);
            expect(result).toBe(false);
            expect(helperServiceMock.getCode).toHaveBeenCalledWith(LOCATION_STATUS.CLOSED);
        });
    });

    describe('isDistributionCenterApplicable', () => {
        it('should return true if locationType is in LOCATION_TYPES_WITH_DISTRIBUTION_CENTER', () => {
            const requestData = { locationType: 'Warehouse' } as ILocationDetails;
            (service as any).LOCATION_TYPES_WITH_DISTRIBUTION_CENTER = ['DISTRIBUTION_CENTER_TYPE'];
            const result = service.isDistributionCenterApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should return false if locationType is not in LOCATION_TYPES_WITH_DISTRIBUTION_CENTER', () => {
            const requestData = { locationType: 'OTHER_TYPE' } as ILocationDetails;
            (service as any).LOCATION_TYPES_WITH_DISTRIBUTION_CENTER = ['DISTRIBUTION_CENTER_TYPE'];
            const result = service.isDistributionCenterApplicable(requestData);
            expect(result).toBe(false);
        });
    });

    describe('isBusinessTypeLevel2Applicable', () => {
        it('should return true if requestStatus is SUBMITTED and user is a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            const form = new UntypedFormGroup({
                businessType: new UntypedFormControl(BUSINESS_TYPE.FB)
            });
            jest.spyOn(permissionsServiceMock, 'getMostPermissiveRoleAvailable').mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);

            const result = service.isBusinessTypeLevel2Applicable(requestData, form);
            expect(result).toBe(true);
        });

        it('should return false if requestStatus is SUBMITTED and user is not a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            const form = new UntypedFormGroup({
                businessType: new UntypedFormControl('')
            });
            jest.spyOn(permissionsServiceMock, 'getMostPermissiveRoleAvailable').mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);

            const result = service.isBusinessTypeLevel2Applicable(requestData, form);
            expect(result).toBe(false);
        });

        it('should return true if requestStatus is not SUBMITTED', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                businessType: new UntypedFormControl(BUSINESS_TYPE.FB)
            });
            const result = service.isBusinessTypeLevel2Applicable(requestData, form);
            expect(result).toBe(true);
        });
    });

    describe('isLocationStatusApplicable', () => {
        it('should return true if user has LOCATION_SUPERVISOR role', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);
            const requestData = {} as ILocationDetails;
            const result = service.isLocationStatusApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should call isLocationStatusOptionDisabled for each option when user is not a LOCATION_SUPERVISOR', () => {
            permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);
            optionsEditabilityServiceMock.isLocationStatusOptionDisabled.mockReturnValue(false);
            const requestData = {} as ILocationDetails;
            const result = service.isLocationStatusApplicable(requestData);
            expect(result).toBe(true);
            expect(optionsEditabilityServiceMock.isLocationStatusOptionDisabled).toHaveBeenCalled();
        });
    });

    describe('isOpeningDateApplicable', () => {
        it('should return false if locationStatus is CLOSED', () => {
            helperServiceMock.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
            const requestData = { locationStatus: LOCATION_STATUS.CLOSED } as ILocationDetails;
            const result = service.isOpeningDateApplicable(requestData);
            expect(result).toBe(false);
        });

        it('should return true for other statuses', () => {
            helperServiceMock.getCode.mockReturnValue('OTHER_STATUS');
            const requestData = { locationStatus: 'OTHER_STATUS' } as ILocationDetails;
            const result = service.isOpeningDateApplicable(requestData);
            expect(result).toBe(true);
        });
    });
    
    describe('Local Store Code (F&B and NAM) applicability', () => {
        it('should return true for RE3 region even when businessType is Retail', () => {
            const reqData = { businessType: BUSINESS_TYPE.RETAIL, region: { code: 'RE3' } } as unknown as ILocationDetails;
            const form = new FormGroup({
                region: new FormControl({ code: 'RE3', shortName: 'NA', name: 'North America' }),
                businessType: new FormControl(BUSINESS_TYPE.RETAIL)
            });
            const result = service.isLocalStoreCodeFBApplicable(reqData, form);
            expect(result).toBe(true);
        });

        it('should return false outside RE3 when businessType is Retail', () => {
            const reqData = { businessType: BUSINESS_TYPE.RETAIL, region: { code: 'RE1' } , fixedAttributes: []} as unknown as ILocationDetails;
            const form = new FormGroup({
                region: new FormControl({ code: 'RE1', shortName: 'EU', name: 'Europe' }),
                businessType: new FormControl(BUSINESS_TYPE.RETAIL)
            });
            const result = service.isLocalStoreCodeFBApplicable(reqData, form);
            expect(result).toBe(false);
        });

        it('should return true outside RE3 when businessType is F&B', () => {
            const reqData = { businessType: BUSINESS_TYPE.FB, region: { code: 'RE1' } } as unknown as ILocationDetails;
            const form = new FormGroup({
                region: new FormControl({ code: 'RE1', shortName: 'EU', name: 'Europe' }),
                businessType: new FormControl(BUSINESS_TYPE.FB)
            });
            const result = service.isLocalStoreCodeFBApplicable(reqData, form);
            expect(result).toBe(true);
        });

        it('isFieldApplicable should pass addEditForm for localStoreCodeFB', () => {
            const field = { field: 'localStoreCodeFB' } as LocationAddEditFormField;
            const reqData = { businessType: BUSINESS_TYPE.RETAIL } as ILocationDetails;
            const form = new FormGroup({
                region: new FormControl({ code: 'RE3' }),
                businessType: new FormControl(BUSINESS_TYPE.RETAIL)
            });
            const result = service.isFieldApplicable(field, reqData, form);
            expect(result).toBe(true);
        });
    });
});
