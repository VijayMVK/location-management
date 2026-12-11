import { TestBed } from '@angular/core/testing';
import { LocationSizeOverviewEditableInputService, ILocationSizeRightPanelField } from './location-size-overview-editable-input.service';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';

describe('LocationSizeOverviewEditableInputService', () => {
    let service: LocationSizeOverviewEditableInputService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationSizeOverviewEditableInputService]
        });
        service = TestBed.inject(LocationSizeOverviewEditableInputService);
    });

    const mockField: ILocationSizeRightPanelField = { field: 'testField', displayedField: 'testDisplay' };
    const mockCategory: ILocationSqmCategory = { category: { code: 'cat1' }, area: 10, displayedArea: 10 } as any;
    let locationData: ILocationSqmInfo;

    beforeEach(() => {
        locationData = {
            locationSqmCategories: [mockCategory],
            otherFohSqm: { testField: 5, testDisplay: 5 },
            bohSqm: { testField: 20, testDisplay: 20 },
            unmappedSpace: 15,
            unmappedSpaceDisplayed: 15
        } as ILocationSqmInfo;
    });

    it('should set focus correctly', () => {
        const obj: any = {};
        service.setFocus(obj, true);
        expect(obj.focused).toBe(true);
    });

    it('should updateValue for number input in otherFohSqm', () => {
        service.updateValue('123.45', mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(123.45);
    });

    it('should addZero for empty input in bohSqm', () => {
        service.addZero({ target: { value: '' } }, mockField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(0);
        expect(locationData.bohSqm[mockField.displayedField]).toBe(0);
    });

    it('should removeZero for zero value in otherFohSqm', () => {
        locationData.otherFohSqm[mockField.field] = 0;
        locationData.otherFohSqm[mockField.displayedField] = 0;
        service.removeZero({ target: { value: '0' } }, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBeNull();
        expect(locationData.otherFohSqm[mockField.displayedField]).toBeNull();
    });

    it('should setAbsoluteValue and convert negative to positive in bohSqm', () => {
        locationData.bohSqm[mockField.field] = -10;
        locationData.bohSqm[mockField.displayedField] = -10;
        service.setAbsoluteValue({ target: { value: -10 } }, mockField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(10);
        expect(locationData.bohSqm[mockField.displayedField]).toBe(10);
    });

    it('should setAbsoluteValue for unmappedSpace', () => {
        locationData.unmappedSpace = -50;
        locationData.unmappedSpaceDisplayed = -50;
        service.setAbsoluteValue({ target: { value: -50 } }, mockField, 'unmappedSpace', locationData);
        expect(locationData.unmappedSpace).toBe(50);
        expect(locationData.unmappedSpaceDisplayed).toBe(50);
    });

    it('should not overwrite SQF display with SQM area on blur', () => {
        const category = locationData.locationSqmCategories[0];
        category.area = 89;
        category.areaSqf = 957.99;
        category.displayedArea = 957.99;

        service.setAbsoluteValue(
            { target: { value: '957.99' } },
            category as any,
            'locationSqmCategories',
            locationData,
            'SQF',
        );

        expect(category.displayedArea).toBe(957.99);
        expect(category.areaSqf).toBe(957.99);
        expect(category.area).toBe(89);
    });

    it('should updateValue for locationSqmCategories', () => {
        service.updateValue('200', mockCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBe(200);
    });

    it('should handle addZero for locationSqmCategories', () => {
        mockCategory.area = undefined as any;
        mockCategory.displayedArea = undefined as any;
        service.addZero({ target: { value: '' } }, mockCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBe(0);
        expect(locationData.locationSqmCategories[0].displayedArea).toBe(0);
    });

    it('should handle removeZero for locationSqmCategories', () => {
        mockCategory.area = 0;
        mockCategory.displayedArea = 0;
        service.removeZero({ target: { value: '0' } }, mockCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBeNull();
        expect(locationData.locationSqmCategories[0].displayedArea).toBeNull();
    });

    it('should handle setFocus with null field', () => {
        expect(() => service.setFocus(null as any, true)).not.toThrow();
    });

    it('should handle updateValue with number input', () => {
        service.updateValue(123.45, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(123.45);
    });

    it('should handle updateValue with object input', () => {
        service.updateValue({ target: { value: '456.78' } }, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(456.78);
    });

    it('should handle updateValue with empty string', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.updateValue('', mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle updateValue with null/undefined event', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.updateValue(null as any, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle updateValue with object without target', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.updateValue({} as any, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle updateValue for unmappedSpace', () => {
        service.updateValue('300.25', mockField, 'unmappedSpace', locationData);
        expect(locationData.unmappedSpace).toBe(300.25);
    });

    it('should handle updateValue for locationSqmCategories with non-matching category', () => {
        const nonMatchingCategory = { category: { code: 'different' } } as any;
        service.updateValue('200', nonMatchingCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBe(null);
    });

    it('should handle updateValue for otherFohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.updateValue('200', nonPanelField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(5);
    });

    it('should handle updateValue for bohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.updateValue('200', nonPanelField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(20);
    });

    it('should handle addZero with non-empty value', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.addZero({ target: { value: '100' } }, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle addZero with null event', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.addZero(null as any, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle addZero for unmappedSpace', () => {
        service.addZero({ target: { value: '' } }, mockField, 'unmappedSpace', locationData);
        expect(locationData.unmappedSpace).toBe(0);
        expect(locationData.unmappedSpaceDisplayed).toBe(0);
    });

    it('should handle addZero for locationSqmCategories with non-matching category', () => {
        const nonMatchingCategory = { category: { code: 'different' } } as any;
        service.addZero({ target: { value: '' } }, nonMatchingCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBe(null);
    });

    it('should handle addZero for otherFohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.addZero({ target: { value: '' } }, nonPanelField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(5);
    });

    it('should handle addZero for bohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.addZero({ target: { value: '' } }, nonPanelField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(20);
    });

    it('should handle removeZero with non-zero value', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.removeZero({ target: { value: '100' } }, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle removeZero with null event', () => {
        const originalValue = locationData.otherFohSqm[mockField.field];
        service.removeZero(null as any, mockField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(originalValue);
    });

    it('should handle removeZero for unmappedSpace', () => {
        locationData.unmappedSpace = 0;
        locationData.unmappedSpaceDisplayed = 0;
        service.removeZero({ target: { value: '0' } }, mockField, 'unmappedSpace', locationData);
        expect(locationData.unmappedSpace).toBeNull();
        expect(locationData.unmappedSpaceDisplayed).toBeNull();
    });

    it('should handle removeZero for locationSqmCategories with non-matching category', () => {
        const nonMatchingCategory = { category: { code: 'different' } } as any;
        service.removeZero({ target: { value: '0' } }, nonMatchingCategory, 'locationSqmCategories', locationData);
        expect(locationData.locationSqmCategories[0].area).toBe(null);
    });

    it('should handle removeZero for otherFohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.removeZero({ target: { value: '0' } }, nonPanelField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(5);
    });

    it('should handle removeZero for bohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.removeZero({ target: { value: '0' } }, nonPanelField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(20);
    });

    it('should handle setAbsoluteValue with positive value', () => {
        service.setAbsoluteValue({ target: { value: 10 } }, mockField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(10);
        expect(locationData.bohSqm[mockField.displayedField]).toBe(10);
    });

    it('should handle setAbsoluteValue with null event as zero', () => {
        service.setAbsoluteValue(null as any, mockField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(0);
        expect(locationData.bohSqm[mockField.displayedField]).toBe(0);
    });

    it('should handle setAbsoluteValue for otherFohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.setAbsoluteValue({ target: { value: -10 } }, nonPanelField, 'otherFohSqm', locationData);
        expect(locationData.otherFohSqm[mockField.field]).toBe(5);
    });

    it('should handle setAbsoluteValue for bohSqm with non-panel field', () => {
        const nonPanelField = { category: { code: 'test' } } as any;
        service.setAbsoluteValue({ target: { value: -10 } }, nonPanelField, 'bohSqm', locationData);
        expect(locationData.bohSqm[mockField.field]).toBe(20);
    });

    it('should handle setAbsoluteValue for unmappedSpace with positive value', () => {
        service.setAbsoluteValue({ target: { value: 10 } }, mockField, 'unmappedSpace', locationData);
        expect(locationData.unmappedSpace).toBe(10);
        expect(locationData.unmappedSpaceDisplayed).toBe(10);
    });

    it('should handle setAbsoluteValue for unmappedSpace with null locationData', () => {
        expect(() => service.setAbsoluteValue({ target: { value: -10 } }, mockField, 'unmappedSpace', null as any)).not.toThrow();
    });

    it('should handle updateValue with null locationData', () => {
        expect(() => service.updateValue('100', mockField, 'otherFohSqm', null as any)).not.toThrow();
    });

    it('should handle addZero with null locationData', () => {
        expect(() => service.addZero({ target: { value: '' } }, mockField, 'otherFohSqm', null as any)).not.toThrow();
    });

    it('should handle removeZero with null locationData', () => {
        expect(() => service.removeZero({ target: { value: '0' } }, mockField, 'otherFohSqm', null as any)).not.toThrow();
    });

    it('should handle setAbsoluteValue with null locationData', () => {
        expect(() => service.setAbsoluteValue({ target: { value: -10 } }, mockField, 'bohSqm', null as any)).not.toThrow();
    });

    it('should handle updateValue with null otherFohSqm', () => {
        locationData.otherFohSqm = null as any;
        expect(() => service.updateValue('100', mockField, 'otherFohSqm', locationData)).not.toThrow();
    });

    it('should handle updateValue with null bohSqm', () => {
        locationData.bohSqm = null as any;
        expect(() => service.updateValue('100', mockField, 'bohSqm', locationData)).not.toThrow();
    });

    it('should handle addZero with null otherFohSqm', () => {
        locationData.otherFohSqm = null as any;
        expect(() => service.addZero({ target: { value: '' } }, mockField, 'otherFohSqm', locationData)).not.toThrow();
    });

    it('should handle addZero with null bohSqm', () => {
        locationData.bohSqm = null as any;
        expect(() => service.addZero({ target: { value: '' } }, mockField, 'bohSqm', locationData)).not.toThrow();
    });

    it('should handle removeZero with null otherFohSqm', () => {
        locationData.otherFohSqm = null as any;
        expect(() => service.removeZero({ target: { value: '0' } }, mockField, 'otherFohSqm', locationData)).not.toThrow();
    });

    it('should handle removeZero with null bohSqm', () => {
        locationData.bohSqm = null as any;
        expect(() => service.removeZero({ target: { value: '0' } }, mockField, 'bohSqm', locationData)).not.toThrow();
    });

    it('should handle setAbsoluteValue with null otherFohSqm', () => {
        locationData.otherFohSqm = null as any;
        expect(() => service.setAbsoluteValue({ target: { value: -10 } }, mockField, 'otherFohSqm', locationData)).not.toThrow();
    });

    it('should handle setAbsoluteValue with null bohSqm', () => {
        locationData.bohSqm = null as any;
        expect(() => service.setAbsoluteValue({ target: { value: -10 } }, mockField, 'bohSqm', locationData)).not.toThrow();
    });

    it('should handle setAbsoluteValue with null field in updateValue function', () => {
        const updateValue = (service as any).updateValue;
        expect(() => updateValue.call(service, locationData?.otherFohSqm, null, 'testField', 'testDisplay')).not.toThrow();
    });

    it('should handle setAbsoluteValue with null fieldKey in updateValue function', () => {
        const updateValue = (service as any).updateValue;
        expect(() => updateValue.call(service, locationData?.otherFohSqm, 'testField', null, 'testDisplay')).not.toThrow();
    });

    it('should handle setAbsoluteValue with null displayedKey in updateValue function', () => {
        const updateValue = (service as any).updateValue;
        expect(() => updateValue.call(service, locationData?.otherFohSqm, 'testField', 'testDisplay', null)).not.toThrow();
    });

    it('should handle setAbsoluteValue with positive inputValue in updateValue function', () => {
        const updateValue = (service as any).updateValue;
        const obj = { testField: -10, testDisplay: -10 };
        updateValue.call(service, obj, 'testField', 'testDisplay');
        expect(obj.testField).toBe(-10);
        expect(obj.testDisplay).toBe(-10);
    });

    it('should test isCategory method', () => {
        const category = { category: { code: 'test' } } as any;
        const field = { field: 'test' } as any;
        expect(service.isCategory(category)).toBe(true);
        expect(service.isCategory(field)).toBe(false);
    });

    it('should test isPanelField method', () => {
        const category = { category: { code: 'test' } } as any;
        const field = { field: 'test' } as any;
        expect(service.isPanelField(field)).toBe(true);
        expect(service.isPanelField(category)).toBe(false);
    });

    it('should test applyAbsoluteAndRound private method', () => {
        const result = (service as any).applyAbsoluteAndRound(-123.456789);
        expect(result).toBe(123.46);
    });

    describe('LocationSizeOverviewEditableInputService fbProperty cases', () => {
        let service: LocationSizeOverviewEditableInputService;
        let locationSqmData: ILocationSqmInfo;
        let field: ILocationSizeValue;

        beforeEach(() => {
            service = new LocationSizeOverviewEditableInputService();
            field = { propertyValue: 0, displayedValue: 0 } as ILocationSizeValue;
            locationSqmData = {} as ILocationSqmInfo;
        });

        it('should update fbProperty value in updateValue', () => {
            service.updateValue('123', field, 'fbProperty', locationSqmData);
            expect(field.propertyValue).toBe(123);
        });

        it('should set propertyValue and displayedValue to 0 in addZero', () => {
            service.addZero({ target: { value: '' } }, field, 'fbProperty', locationSqmData);
            expect(field.propertyValue).toBe(0);
            expect(field.displayedValue).toBe(0);
        });

        it('should set propertyValue and displayedValue to null in removeZero', () => {
            service.removeZero({ target: { value: '0' } }, field, 'fbProperty', locationSqmData);
            expect(field.propertyValue).toBeNull();
            expect(field.displayedValue).toBeNull();
        });

        it('should apply absolute and round for fbProperty in setAbsoluteValue', () => {
            field.propertyValue = -12.345;
            field.displayedValue = -12.345;
            service.setAbsoluteValue({ target: { value: -12.345 } }, field, 'fbProperty', locationSqmData);
            expect(field.propertyValue).toBe(12.35);
            expect(field.displayedValue).toBe(12.35);
        });
    });
});
