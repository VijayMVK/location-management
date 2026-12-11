import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { CitiesAddEditDialogComponent } from './cities-add-edit-dialog.component';
import { CitiesService } from '../../services/cities.service';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { AlertService } from 'app/core/services/alert.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ReactiveFormsModule, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HasCellErrorPipe } from 'app/shared/pipes/has-cell-error.pipe';

describe('CitiesAddEditDialogComponent', () => {
    let component: CitiesAddEditDialogComponent;
    let fixture: ComponentFixture<CitiesAddEditDialogComponent>;
    let mockCitiesService: jest.Mocked<CitiesService>;
    let mockConfigurationFormService: jest.Mocked<ConfigurationFormService>;
    let mockAlertService: jest.Mocked<AlertService>;
    let mockDialogRef: jest.Mocked<MatDialogRef<CitiesAddEditDialogComponent>>;

    beforeEach(() => {
        mockCitiesService = {
            updateExistingCity: jest.fn(),
            saveNewCity: jest.fn(),
        } as unknown as jest.Mocked<CitiesService>;

        mockConfigurationFormService = {
            mapErrorMessages: jest.fn(),
            initFormControls: jest.fn().mockReturnValue(
                new UntypedFormGroup({
                    name: new UntypedFormControl(''),
                    country: new UntypedFormControl(''),
                }),
            ),
        } as unknown as jest.Mocked<ConfigurationFormService>;

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        } as unknown as jest.Mocked<AlertService>;

        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<CitiesAddEditDialogComponent>>;

        TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, CitiesAddEditDialogComponent, HasCellErrorPipe],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: CitiesService, useValue: mockCitiesService },
                { provide: ConfigurationFormService, useValue: mockConfigurationFormService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { city: { id: 1, name: 'Test City' } } },
                LocationManagementTrackByService,
                UntypedFormBuilder,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CitiesAddEditDialogComponent);
        component = fixture.componentInstance;
    });

    it('should initialize dialog with data', () => {
        component.initializeDialog();
        expect(component.city).toEqual({ id: 1, name: '' });
    });

    it('should call saveNewCity and handle success', () => {
        mockCitiesService.saveNewCity.mockReturnValue(of(null));
        jest.spyOn(component, 'onSuccess');
        component.saveNewCity();
        expect(mockCitiesService.saveNewCity).toHaveBeenCalled();
        expect(component.onSuccess).toHaveBeenCalled();
        expect(component.formErrors).toEqual([]);
    });

    it('should call saveNewCity and handle error', () => {
        const errorResponse = new HttpErrorResponse({ error: 'Error' });
        mockCitiesService.saveNewCity.mockReturnValue(throwError(() => errorResponse));
        mockConfigurationFormService.mapErrorMessages.mockReturnValue([{ field: 'name', message: 'Invalid' }]);
        component.saveNewCity();
        expect(mockCitiesService.saveNewCity).toHaveBeenCalledWith(component.city);
        expect(component.formErrors).toEqual([{ field: 'name', message: 'Invalid' }]);
        expect(mockAlertService.error).toHaveBeenCalled();
    });

    describe('onFieldBlur', () => {
        it('should trim text input values', () => {
            const field = { inputType: 'text', formControlName: 'testField' };
            component.addEditForm.addControl('testField', new UntypedFormControl('  test  '));
            component.onFieldBlur(field, {});
            expect(component.addEditForm.controls['testField'].value).toBe('test');
        });

        it('should handle all onFieldBlur scenarios correctly', () => {
            const field = {
                inputType: 'text',
                formControlName: 'sampleField',
                onBlur: 'customOnBlurMethod',
                formControl: new UntypedFormControl('   initial value   '),
            };
            const col = { field: 'colField', inputType: 'number' };
            const event = { target: { value: '   new value   ' }, relatedTarget: null };
            const fieldValue = 'testFieldValue';
            const index = 0;
            jest.spyOn(component, 'shouldReturnOnBlur').mockReturnValue(false);
            jest.spyOn(component, 'handleTextInputBlur').mockImplementation();
            jest.spyOn(component, 'invokeCustomOnBlur').mockImplementation();
            jest.spyOn(component, 'getControl').mockReturnValue(new UntypedFormControl(''));
            jest.spyOn(component, 'handleInputValue').mockImplementation();
            component['customOnBlurMethod'] = jest.fn();
            component.addEditForm.addControl('sampleField', new UntypedFormControl('   sample value   '));
            component.onFieldBlur(field, event, fieldValue, index, col);
            expect(component.shouldReturnOnBlur).toHaveBeenCalledWith(event);
            expect(component.handleTextInputBlur).toHaveBeenCalled();
            expect(component.invokeCustomOnBlur).toHaveBeenCalledWith(field, event, fieldValue, index);
            expect(component.getControl).toHaveBeenCalledWith(field, index, col);
            expect(component.handleInputValue).toHaveBeenCalled();
        });

        it('should handle number input values correctly', () => {
            const control = new UntypedFormControl();
            const event = { target: { value: '-42' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(null);
            control.setValue(5);
            event.target.value = '';
            component.handleNumberInputValue(control, event);
            expect(control.value).toEqual(5);
            control.setValue(10);
            event.target.value = '10';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
            event.target.value = 'invalid';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
        });

        it('should trim text input and update the form control value', () => {
            const field = { formControlName: 'exampleField', inputType: 'text' };
            component.addEditForm = new UntypedFormGroup({
                exampleField: new UntypedFormControl('  trimmed value  '),
            });
            const event = { relatedTarget: null, target: { value: '  trimmed value  ' } };
            component.onFieldBlur(field, event);
            expect(component.addEditForm.controls['exampleField'].value).toBe('trimmed value');
        });

        it('should not process blur if event target is a MAT-OPTION', () => {
            const event = { relatedTarget: { nodeName: 'MAT-OPTION' } };
            const field = {};
            jest.spyOn(component, 'handleTextInputBlur');
            component.onFieldBlur(field, event);
            expect(component.handleTextInputBlur).not.toHaveBeenCalled();
        });

        it('should handle number input if input is empty', () => {
            const field = { formControl: new UntypedFormControl(123), inputType: 'number' };
            const event = { target: { value: '' } };
            component.onFieldBlur(field, event);
            expect(field.formControl.value).toEqual(123);
        });
    });

    it('should trim text field value on blur', () => {
        component.addEditForm.addControl('name', component.formBuilder.control('  Test  '));
        const mockField = { inputType: 'text', formControlName: 'name' };
        const mockEvent = { relatedTarget: null, target: { value: '  Test  ' } };
        component.onFieldBlur(mockField, mockEvent);
        expect(component.addEditForm.controls['name'].value).toBe('');
    });

    it('should clear form', () => {
        component.fields = [{ formControl: component.formBuilder.control('name') }];
        jest.spyOn(component, 'clearField').mockImplementation();
        component.clearForm();
        expect(component.city).toEqual({});
        expect(component.clearField).toHaveBeenCalled();
    });

    it('should call updateExistingCity and handle success', () => {
        mockCitiesService.updateExistingCity.mockReturnValue(of(null));
        jest.spyOn(component, 'onSuccess');
        component.updateExistingCity();
        expect(mockCitiesService.updateExistingCity).toHaveBeenCalled();
        expect(component.onSuccess).toHaveBeenCalled();
        expect(component.formErrors).toEqual([]);
    });

    it('should call updateExistingCity and handle error', () => {
        const errorResponse = new HttpErrorResponse({ error: 'Error' });
        mockCitiesService.updateExistingCity.mockReturnValue(throwError(() => errorResponse));
        mockConfigurationFormService.mapErrorMessages.mockReturnValue([{ field: 'name', message: 'Invalid' }]);
        component.updateExistingCity();
        expect(mockCitiesService.updateExistingCity).toHaveBeenCalledWith(component.city);
        expect(component.formErrors).toEqual([{ field: 'name', message: 'Invalid' }]);
        expect(mockAlertService.error).toHaveBeenCalled();
    });

    it('should call updateExistingCity when isCityExistent() is true', () => {
        jest.spyOn(component, 'isCityExistent').mockReturnValue(true);
        mockCitiesService.updateExistingCity.mockReturnValue(of(null));
        jest.spyOn(component, 'onSuccess');
        component.save();
        expect(mockCitiesService.updateExistingCity).toHaveBeenCalled();
    });

    it('should call saveNewCity when isCityExistent() is false', () => {
        jest.spyOn(component, 'isCityExistent').mockReturnValue(false);
        mockCitiesService.saveNewCity.mockReturnValue(of(null));
        jest.spyOn(component, 'onSuccess');
        component.save();
        expect(mockCitiesService.saveNewCity).toHaveBeenCalled();
    });

    it('should handle number input value below zero', () => {
        const control = component.formBuilder.control(-5);
        const mockEvent = { target: { value: '-5' } };
        component.handleNumberInputValue(control, mockEvent);
        expect(control.value).toBe(5);
    });
});
















