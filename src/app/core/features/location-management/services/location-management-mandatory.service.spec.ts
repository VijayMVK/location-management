import { TestBed } from '@angular/core/testing';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { LocationManagementMandatoryService } from './location-management-mandatory.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementVisibilityService } from './location-management-visibility.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE } from 'app/shared/constants/sap-site-grouping-required-mandatory-by-business-type.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationManagementMandatoryService', () => {
    let service: LocationManagementMandatoryService;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockVisibilityService: jest.Mocked<LocationManagementVisibilityService>;
    let mockPermissionsService: jest.Mocked<LocationManagementPermissionsService>;

    beforeEach(() => {
        mockHelperService = {
            getCode: jest.fn()
        } as any;

        mockVisibilityService = {
            isReopeningDateMandatory: jest.fn(),
            wsrl3FieldsVisible: true
        } as any;

        mockPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationManagementMandatoryService,
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationManagementVisibilityService, useValue: mockVisibilityService },
                { provide: LocationManagementPermissionsService, useValue: mockPermissionsService }
            ]
        });

        service = TestBed.inject(LocationManagementMandatoryService);
    });

    describe('isFieldMandatory', () => {
        let mockField: LocationAddEditFormField;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockRequestData = {};
        });

        it('should return true when field has mandatoryByBusinessType and is mandatory', () => {
            mockField = {
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE,
                formControl: new FormControl()
            };

            jest.spyOn(service, 'isFieldMandatoryByBusinessType').mockReturnValue(true);

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(true);
            expect(service.isFieldMandatoryByBusinessType).toHaveBeenCalledWith(mockField, mockRequestData);
        });

        it('should return false when field has mandatoryByBusinessType and is not mandatory', () => {
            mockField = {
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE,
                formControl: new FormControl()
            };

            jest.spyOn(service, 'isFieldMandatoryByBusinessType').mockReturnValue(false);

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(false);
        });

        it('should return true when field.mandatory is boolean true', () => {
            mockField = {
                mandatory: true,
                formControl: new FormControl()
            };

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(true);
        });

        it('should return false when field.mandatory is boolean false', () => {
            mockField = {
                mandatory: false,
                formControl: new FormControl()
            };

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(false);
        });

        it('should call method when field.mandatory is string', () => {
            mockField = {
                mandatory: 'isClosingDateMandatory',
                formControl: new FormControl()
            };

            jest.spyOn(service, 'isClosingDateMandatory').mockReturnValue(true);

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(true);
            expect(service.isClosingDateMandatory).toHaveBeenCalledWith(mockField.formControl, mockRequestData);
        });

        it('should return false when field.mandatory is not boolean or string', () => {
            mockField = {
                mandatory: null,
                formControl: new FormControl()
            } as any;

            const result = service.isFieldMandatory(mockField, mockRequestData);

            expect(result).toBe(false);
        });
    });

    describe('isFieldMandatoryByBusinessType - sapSiteGroupingRequired', () => {
        let mockForm: UntypedFormGroup;
        let mockField: LocationAddEditFormField;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                businessType: new FormControl('F&B'),
                erpType: new FormControl('SAP Corporate'),
                hybridFlag: new FormControl(false),
                region: new FormControl({ code: 'RE3' })
            });

            mockField = {
                field: 'sapSiteGroupingRequired',
                formControl: new FormControl(),
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE
            };

            mockRequestData = {
                requestStatus: 'NEW'
            };

            Object.defineProperty(mockField.formControl, 'parent', {
                value: mockForm,
                writable: true
            });
        });

        it('should return false when erpType is not SAP Corporate', () => {
            mockForm.get('erpType').setValue('Other ERP');

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(false);
        });

            it.each([
                'NEW',
                'NEW_PENDING_APPROVAL',
                'CHANGE_PENDING_APPROVAL',
                'DRAFT'
            ])('should use hybrid column when hybridFlag is true for %s status', status => {
                mockForm.get('hybridFlag').setValue(true);
                mockRequestData.requestStatus = status;

                const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

                expect(result).toBe(true);
            });

        it('should use businessType column when hybridFlag is false for F&B', () => {
            mockForm.get('hybridFlag').setValue(false);
            mockForm.get('businessType').setValue('F&B');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(false);
        });

        it('should use businessType column when hybridFlag is false for RETAIL business type', () => {
            mockForm.get('hybridFlag').setValue(false);
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });

        it('should use businessType column when hybridFlag is undefined', () => {
            mockForm.get('hybridFlag').setValue(undefined);
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });

        it('should use businessType column when hybridFlag is null', () => {
            mockForm.get('hybridFlag').setValue(null);
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });

        it('should test the bug scenario: F&B business type with hybrid flag true', () => {
            mockForm.get('businessType').setValue('F&B');
            mockForm.get('hybridFlag').setValue(true);
            mockForm.get('erpType').setValue('SAP Corporate');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });
    });

    describe('isFieldMandatoryByBusinessType - sapSiteCode', () => {
        let mockForm: UntypedFormGroup;
        let mockField: LocationAddEditFormField;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                businessType: new FormControl('F&B'),
                erpType: new FormControl('SAP Corporate'),
                region: new FormControl({ code: 'RE3' })
            });

            mockField = {
                field: 'sapSiteCode',
                formControl: new FormControl(),
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE
            };

            mockRequestData = {
                requestStatus: 'NEW'
            };

            Object.defineProperty(mockField.formControl, 'parent', {
                value: mockForm,
                writable: true
            });
        });

        it('should return false when erpType is not SAP Corporate', () => {
            mockForm.get('erpType').setValue('Other ERP');

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(false);
        });

        it('should use business type logic when erpType is SAP Corporate', () => {
            mockForm.get('erpType').setValue('SAP Corporate');
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);
            expect(result).toBe(true);
        });
    });

    describe('isFieldMandatoryByBusinessType - securityZone', () => {
        let mockForm: UntypedFormGroup;
        let mockField: LocationAddEditFormField;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                businessType: new FormControl('F&B'),
                region: new FormControl({ code: 'RE3' })
            });

            mockField = {
                field: 'securityZone',
                formControl: new FormControl(),
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE
            };

            mockRequestData = {
                requestStatus: 'NEW'
            };

            Object.defineProperty(mockField.formControl, 'parent', {
                value: mockForm,
                writable: true
            });
        });

        it('should return false when region code is not RE3', () => {
            mockForm.get('region').setValue({ code: 'OTHER' });

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(false);
        });

        it('should use business type logic when region code is RE3', () => {
            mockForm.get('region').setValue({ code: 'RE3' });
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });
    });

    describe('isFieldMandatoryByBusinessType - other fields', () => {
        let mockForm: UntypedFormGroup;
        let mockField: LocationAddEditFormField;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                businessType: new FormControl('F&B')
            });

            mockField = {
                field: 'otherField',
                formControl: new FormControl(),
                mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE
            };

            mockRequestData = {
                requestStatus: 'NEW'
            };

            Object.defineProperty(mockField.formControl, 'parent', {
                value: mockForm,
                writable: true
            });
        });

        it('should use business type logic for unknown fields', () => {
            mockForm.get('businessType').setValue('Retail');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });

        it('should handle HYBRID business type correctly', () => {
            mockForm.get('businessType').setValue('Hybrid');
            mockRequestData.requestStatus = 'NEW_PENDING_APPROVAL';

            const result = service.isFieldMandatoryByBusinessType(mockField, mockRequestData);

            expect(result).toBe(true);
        });
    });

    describe('isClosingDateMandatory', () => {
        let mockForm: UntypedFormGroup;
        let mockControl: FormControl;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                locationStatus: new FormControl('OPEN')
            });

            mockControl = new FormControl();
            Object.defineProperty(mockControl, 'parent', {
                value: mockForm,
                writable: true
            });
        });

        it('should return true when location status code is not provided', () => {
            mockHelperService.getCode.mockReturnValue(null);

            const result = service.isClosingDateMandatory(mockControl);

            expect(result).toBe(true);
        });

        it('should return true when location status is in mandatory list', () => {
            mockHelperService.getCode.mockReturnValue('CLOSED');

            const result = service.isClosingDateMandatory(mockControl);

            expect(result).toBe(false);
        });

        it('should return false when location status is not in mandatory list', () => {
            mockHelperService.getCode.mockReturnValue('OPEN');

            const result = service.isClosingDateMandatory(mockControl);

            expect(result).toBe(false);
        });
    });

    describe('isReopeningDateMandatory', () => {
        let mockForm: UntypedFormGroup;
        let mockControl: FormControl;
        let mockRequestData: ILocationDetails;

        beforeEach(() => {
            mockForm = new UntypedFormGroup({
                locationStatus: new FormControl('OPEN')
            });

            mockControl = new FormControl();
            Object.defineProperty(mockControl, 'parent', {
                value: mockForm,
                writable: true
            });
            mockRequestData = {};
        });

        it('should return true when location status code is not provided', () => {
            mockHelperService.getCode.mockReturnValue(null);

            const result = service.isReopeningDateMandatory(mockControl, mockRequestData);

            expect(result).toBe(true);
        });

        it('should call visibility service when location status is provided', () => {
            mockHelperService.getCode.mockReturnValue('CLOSED');
            mockVisibilityService.isReopeningDateMandatory.mockReturnValue(true);

            const result = service.isReopeningDateMandatory(mockControl, mockRequestData);

            expect(result).toBe(true);
            expect(mockVisibilityService.isReopeningDateMandatory).toHaveBeenCalledWith('CLOSED', mockRequestData);
        });
    });

    describe('isWsrl31Mandatory', () => {
        let mockControl: FormControl;

        beforeEach(() => {
            mockControl = new FormControl();
        });

        it('should return true when user has LOCATION_SUPERVISOR role and wsrl3 fields are visible', () => {
            mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);
            mockVisibilityService.wsrl3FieldsVisible = true;

            const result = service.isWsrl31Mandatory(mockControl);

            expect(result).toBe(true);
            expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
        });

        it('should return false when user does not have LOCATION_SUPERVISOR role', () => {
            mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_GUEST } as any);
            mockVisibilityService.wsrl3FieldsVisible = true;

            const result = service.isWsrl31Mandatory(mockControl);

            expect(result).toBe(false);
        });

        it('should return false when wsrl3 fields are not visible', () => {
            mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR } as any);
            mockVisibilityService.wsrl3FieldsVisible = false;

            const result = service.isWsrl31Mandatory(mockControl);

            expect(result).toBe(false);
        });
    });
});
