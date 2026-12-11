import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { LocationFieldTooltipPipe } from './location-field-tooltip.pipe';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { LocationManagementAddEditStoreService } from 'app/core/features/location-management/components/location-management-add-edit/location-management-add-edit.store.service';

describe('LocationFieldTooltipPipe', () => {
    let pipe: LocationFieldTooltipPipe;
    let applicabilityService: jest.Mocked<LocationManagementApplicabilityService>;
    let storeMock: {
        requestData: jest.Mock;
        profile: jest.Mock;
        isShopSizeDisabled: jest.Mock;
        isFixedAttributeField: jest.Mock;
        fields: any[];
    };

    beforeEach(() => {
        applicabilityService = {
            isFieldApplicable: jest.fn().mockReturnValue(true),
            isGlobalNameEditable: jest.fn().mockReturnValue(true)
        } as any;

        storeMock = {
            requestData: jest.fn().mockReturnValue({}),
            profile: jest.fn().mockReturnValue(undefined),
            isShopSizeDisabled: jest.fn().mockReturnValue(false),
            isFixedAttributeField: jest.fn().mockReturnValue(false),
            fields: []
        };

        TestBed.configureTestingModule({
            providers: [
                LocationFieldTooltipPipe,
                { provide: LocationManagementApplicabilityService, useValue: applicabilityService },
                { provide: LocationManagementAddEditStoreService, useValue: storeMock }
            ]
        });

        pipe = TestBed.inject(LocationFieldTooltipPipe);
    });

    it('should return tooltip when field is disabled in profile', () => {
        const field = { field: 'testField', label: 'Test Field' } as any;
        const profile = { disabledFields: ['testField'] } as any;
        storeMock.profile.mockReturnValue(profile);

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}));

        expect(result).toBe('Test Field is not editable for your current role and request.');
    });

    it('should return tooltip when parent field is empty', () => {
        const field = { field: 'child', label: 'Child', parentField: 'parent' } as any;
        storeMock.fields = [{ field: 'parent', label: 'Parent Field', inputType: 'text' }] as any;
        const form = new FormGroup({ parent: new FormControl('') });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBe('First you will need to choose a Parent Field.');
    });

    it('should return tooltip when parent radio field has no value', () => {
        const field = { field: 'child', label: 'Child', parentField: 'parent' } as any;
        storeMock.fields = [{ field: 'parent', label: 'Parent', inputType: 'radio' }] as any;
        const form = new FormGroup({ parent: new FormControl(null) });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBe('First you will need to choose a Parent.');
    });

    it('should skip missing parent field metadata and return null when applicable', () => {
        const field = { field: 'child', label: 'Child', parentField: ['missing', 'parent'] } as any;
        storeMock.fields = [{ field: 'parent', label: 'Parent', inputType: 'text' }] as any;
        const form = new FormGroup({ parent: new FormControl('value') });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBeNull();
    });

    it('should return tooltip when field is not applicable', () => {
        applicabilityService.isFieldApplicable.mockReturnValue(false);
        const field = { field: 'xyz', label: 'XYZ' } as any;

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}));

        expect(result).toBe('This field is not applicable.');
    });

    it('should return tooltip when globalName is not editable', () => {
        const field = { field: 'globalName', label: 'Global Name' } as any;
        applicabilityService.isGlobalNameEditable.mockReturnValue(false);

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}));

        expect(result).toBe('Global Name can only be edited by Location Supervisor after first submission.');
    });

    it('should return tooltip for disabled totalCommercialSpace field', () => {
        const field = { field: 'totalCommercialSpace', label: 'Total Commercial Space' } as any;

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}), true);

        expect(result).toBe('The value change for this field is disabled. You can contact a Supervisor for any changes needed.');
    });

    it('should return tooltip for disabled totalContractualSpace field', () => {
        const field = { field: 'totalContractualSpace', label: 'Total Contractual Space' } as any;

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}), true);

        expect(result).toBe('The value change for this field is disabled. You can contact a Supervisor for any changes needed.');
    });

    it('should return North America business type tooltip with taxation type label', () => {
        const field = { field: 'businessTypeLvl2', label: 'Business Type Level 2' } as any;
        storeMock.fields = [{ field: 'taxationType', label: 'Taxation Type' }] as any;
        const form = new FormGroup({
            region: new FormControl({ code: 'RE3' }),
            businessType: new FormControl(BUSINESS_TYPE.RETAIL),
            taxationType: new FormControl(null)
        });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBe('First you will need to choose a Taxation Type.');
    });

    it('should use default taxation type label when field metadata is missing', () => {
        const field = { field: 'businessTypeLvl2', label: 'Business Type Level 2' } as any;
        const form = new FormGroup({
            region: new FormControl({ code: 're3' }),
            businessType: new FormControl(BUSINESS_TYPE.RETAIL),
            taxationType: new FormControl(null)
        });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBe('First you will need to choose a Taxation Type.');
    });

    it('should return null when business type lvl2 conditions are not met', () => {
        const field = { field: 'businessTypeLvl2', label: 'Business Type Level 2' } as any;
        const form = new FormGroup({
            region: new FormControl({ code: 'EU1' }),
            businessType: new FormControl(BUSINESS_TYPE.RETAIL),
            taxationType: new FormControl('TAX')
        });

        const result = pipe.transform(field, storeMock.requestData(), form);

        expect(result).toBeNull();
    });

    it('should return null for applicable enabled field without special rules', () => {
        const field = { field: 'city', label: 'City' } as any;

        const result = pipe.transform(field, storeMock.requestData(), new FormGroup({}));

        expect(result).toBeNull();
    });
});
