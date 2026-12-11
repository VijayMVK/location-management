import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewEditableInputComponent } from './location-size-overview-editable-input.component';
import { LocationPanelSection, LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { EditableInputFieldPropertyPipe } from 'app/shared/pipes/editable-input-field-property.pipe';
import { RemoveSpacesPipe } from 'app/shared/pipes/remove-spaces.pipe';
import { GetTooltipPipe } from 'app/shared/pipes/get-tooltip.pipe';
import { GetColorPipe } from 'app/shared/pipes/get-color.pipe';
import { IsShopSizeDisabledPipe } from 'app/shared/pipes/is-shop-size-disabled.pipe';
import { GetDescriptionPipe } from 'app/shared/pipes/get-description.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';

describe('LocationSizeOverviewEditableInputComponent', () => {
    let component: LocationSizeOverviewEditableInputComponent;
    let fixture: ComponentFixture<LocationSizeOverviewEditableInputComponent>;
    let editableInputService: LocationSizeOverviewEditableInputService;

    const mockField: ILocationSizeRightPanelField = { label: 'Test', displayedField: 'test' } as any;
    const mockLocationSqmData: ILocationSqmInfo = {
        otherFohSqm: { test: 100 },
        bohSqm: { test: 200 },
    } as any;

    beforeEach(async () => {
        const editableServiceMock = {
            setFocus: jest.fn(),
            updateValue: jest.fn(),
            addZero: jest.fn(),
            removeZero: jest.fn(),
            setAbsoluteValue: jest.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [
                FormsModule,
                MatDialogModule,
                MatFormFieldModule,
                MatInputModule,
                NoopAnimationsModule,
                LocationSizeOverviewEditableInputComponent,
                EditableInputFieldPropertyPipe,
                RemoveSpacesPipe,
                GetTooltipPipe,
                IsShopSizeDisabledPipe,
                UnitSymbolPipe,
                GetColorPipe,
                GetDescriptionPipe
            ],
            providers: [
                { provide: LocationSizeOverviewEditableInputService, useValue: editableServiceMock },
                { provide: LocationManagementPermissionsService, useValue: {} },
                { provide: HelperService, useValue: {} },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewEditableInputComponent);
        component = fixture.componentInstance;
        component.field = mockField;
        component.panelSection = 'otherFohSqm' as LocationPanelSection;
        component.locationSqmData = mockLocationSqmData;
        component.currentUnitOfMeasure = 'sqm';
        editableInputService = TestBed.inject(LocationSizeOverviewEditableInputService);
        fixture.detectChanges();
    });

    it('should update value and call service', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('123.45', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
        expect(editableInputService.updateValue).toHaveBeenCalled();
    });

    it('should remove zero on focus', () => {
        const event = { target: { value: '100' } } as any;
        component.onFocus(event, mockField, component.panelSection);
        expect(editableInputService.removeZero).toHaveBeenCalledWith(
            event,
            mockField,
            component.panelSection,
            component.locationSqmData,
            component.currentUnitOfMeasure,
        );
    });

    it('should get display value from locationSqmData', () => {
        expect(component.getDisplayValue()).toBe(100);
        component.panelSection = 'bohSqm';
        expect(component.getDisplayValue()).toBe(200);
    });

    it('should get display value for locationSqmCategories', () => {
        const mockCategory = { displayedArea: 150 } as any;
        component.field = mockCategory;
        component.panelSection = 'locationSqmCategories';
        expect(component.getDisplayValue()).toBe(150);
    });

    it('should get display value for locationSqmCategories without displayedArea', () => {
        const mockCategory = {} as any;
        component.field = mockCategory;
        component.panelSection = 'locationSqmCategories';
        expect(component.getDisplayValue()).toBe(0);
    });

    it('should get display value for unmappedSpace', () => {
        const mockField = { displayedField: 'unmappedSpaceDisplayed' } as any;
        component.field = mockField;
        component.panelSection = 'unmappedSpace';
        component.locationSqmData = { unmappedSpaceDisplayed: 300 } as any;
        expect(component.getDisplayValue()).toBe(300);
    });

    it('should get display value for unmappedSpace without displayedField', () => {
        const mockField = {} as any;
        component.field = mockField;
        component.panelSection = 'unmappedSpace';
        expect(component.getDisplayValue()).toBe(0);
    });

    it('should get display value for otherFohSqm without displayedField', () => {
        const mockField = {} as any;
        component.field = mockField;
        component.panelSection = 'otherFohSqm';
        expect(component.getDisplayValue()).toBe(0);
    });

    it('should get display value for bohSqm without displayedField', () => {
        const mockField = {} as any;
        component.field = mockField;
        component.panelSection = 'bohSqm';
        expect(component.getDisplayValue()).toBe(0);
    });

    it('should get display value for unknown panel section', () => {
        component.panelSection = 'unknown' as any;
        expect(component.getDisplayValue()).toBe(0);
    });

    it('should call addZero on blur', () => {
        const addZeroSpy = jest.spyOn(component, 'addZero');
        const event = { target: { value: '123' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(addZeroSpy).toHaveBeenCalledWith(event, mockField, component.panelSection);
    });

    it('should call setAbsoluteValue on blur', () => {
        const setAbsoluteValueSpy = jest.spyOn(component, 'setAbsoluteValue');
        const event = { target: { value: '123' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(setAbsoluteValueSpy).toHaveBeenCalledWith({ target: { value: '123' } } as any, mockField, component.panelSection);
    });

    it('should emit fieldError "Invalid number" for non-numeric input', () => {
        const errorSpy = jest.spyOn(component.fieldError, 'emit');
        const event = { target: { value: 'invalid' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(errorSpy).toHaveBeenCalledWith({ field: mockField, error: 'Invalid number' });
    });

    it('should emit fieldError "Invalid number" for exponential numbers', () => {
        const errorSpy = jest.spyOn(component.fieldError, 'emit');
        const event = { target: { value: '8.99E+27' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(errorSpy).toHaveBeenCalledWith({ field: mockField, error: 'Invalid number' });
    });

    it('should not emit fieldError for valid number', () => {
        const errorSpy = jest.spyOn(component.fieldError, 'emit');
        const event = { target: { value: '5,689,765,897,655,468.00' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(errorSpy).toHaveBeenCalledWith({ field: mockField, error: '' });
    });

    it('should handle empty string without error', () => {
        const errorSpy = jest.spyOn(component.fieldError, 'emit');
        const event = { target: { value: '' } } as any;
        component.onBlur(event, mockField, component.panelSection);
        expect(errorSpy).toHaveBeenCalledWith({ field: mockField, error: '' });
    });

    it('should call setFocus and removeZero on focus', () => {
        const setFocusSpy = jest.spyOn(component, 'setFocus');
        const removeZeroSpy = jest.spyOn(component, 'removeZero');
        const event = { target: { value: '100' } } as any;
        component.onFocus(event, mockField, component.panelSection);
        expect(setFocusSpy).toHaveBeenCalledWith(mockField, true);
        expect(removeZeroSpy).toHaveBeenCalledWith(event, mockField, component.panelSection);
    });

    it('should keep raw inputText while typing so decimals are not rewritten', () => {
        component.field = { ...mockField, focused: true } as any;
        component.onInputChange('8.', mockField, component.panelSection);
        expect(component.inputText).toBe('8.');
        component.onInputChange('8.2', mockField, component.panelSection);
        expect(component.inputText).toBe('8.2');
        component.onInputChange('8.21', mockField, component.panelSection);
        expect(component.inputText).toBe('8.21');
    });

    it('should seed inputText from display value on focus', () => {
        component.panelSection = 'otherFohSqm';
        component.locationSqmData = {
            otherFohSqm: { testDisplay: 8.21 },
        } as any;
        component.field = { field: 'test', displayedField: 'testDisplay' } as any;
        component.onFocus({ target: { value: '8.21' } } as any, component.field, component.panelSection);
        expect(component.inputText).toBe('8.21');
    });

    it('should clear inputText on blur', () => {
        component.inputText = '8.2';
        component.onBlur({ target: { value: '8.2' } } as any, mockField, component.panelSection);
        expect(component.inputText).toBe('');
    });

    it('should call addZero service method', () => {
        const event = { target: { value: '100' } } as any;
        component.addZero(event, mockField, component.panelSection);
        expect(editableInputService.addZero).toHaveBeenCalledWith(
            event,
            mockField,
            component.panelSection,
            component.locationSqmData,
            component.currentUnitOfMeasure,
        );
    });

    it('should call removeZero service method', () => {
        const event = { target: { value: '100' } } as any;
        component.removeZero(event, mockField, component.panelSection);
        expect(editableInputService.removeZero).toHaveBeenCalledWith(
            event,
            mockField,
            component.panelSection,
            component.locationSqmData,
            component.currentUnitOfMeasure,
        );
    });

    it('should call setAbsoluteValue service method', () => {
        const event = { target: { value: 100 } } as any;
        component.setAbsoluteValue(event, mockField, component.panelSection);
        expect(editableInputService.setAbsoluteValue).toHaveBeenCalledWith(
            event,
            mockField,
            component.panelSection,
            component.locationSqmData,
            component.currentUnitOfMeasure,
        );
    });

    it('should handle updateValue with comma-separated number', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('1,234.56', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });

    it('should handle updateValue with decimal precision', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('123.456789', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });

    it('should handle updateValue with zero', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('0', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });

    it('should handle updateValue with negative number', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('-50.25', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });

    it('should handle updateValue with empty string', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });

    it('should handle updateValue with invalid number', () => {
        const valueSpy = jest.spyOn(component.valueChange, 'emit');
        component.updateValue('invalid', mockField, component.panelSection);
        expect(valueSpy).toHaveBeenCalledWith();
    });
});
