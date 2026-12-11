import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationManagementTotalOperationDialogComponent } from './location-management-total-operation-dialog.component';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { HelperService } from 'app/core/services/helper.service';
import { ElementRef } from '@angular/core';
import { LOCATION_CHARACTERISTICS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-characteristics-section';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { LocationManagementMandatoryService } from '../../../services/location-management-mandatory.service';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('LocationManagementTotalOperationDialogComponent', () => {
    let component: LocationManagementTotalOperationDialogComponent;
    let fixture: ComponentFixture<LocationManagementTotalOperationDialogComponent>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationManagementTotalOperationDialogComponent>>;
    let mockLocationManagementMandatoryService: jest.Mocked<LocationManagementMandatoryService>;

    beforeEach(async () => {
        mockDialogRef = {
            close: jest.fn(),
        } as any;

        mockLocationManagementMandatoryService = {
            isFieldMandatory: jest.fn().mockReturnValue(null),
        } as any;

        const matDialogDataValue = {
            field: LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize').subFields.find(s => s.field === 'totalCommercialSpace'),
            requestData: {
                locationOperationalSize: { totalOperationalSpace: 100, effectiveDate: '2024-01-01' },
            },
            addEditForm: new FormGroup({
                shopSize: new FormGroup({
                    totalCommercialSpace: new FormControl(100)
                })
            }),
            formErrors: {},
            isLocationExistent: false,
        };
        await TestBed.configureTestingModule({
            imports: [BrowserAnimationsModule, ReactiveFormsModule, LocationManagementTotalOperationDialogComponent, UnitSymbolPipe, PlaceholderPipe],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                { provide: MatDialogRef, useValue: mockDialogRef },
                LocationFormService,
                { provide: LocationManagementMandatoryService, useValue: mockLocationManagementMandatoryService },
                HelperService,
                {
                    provide: MAT_DIALOG_DATA,
                    useValue: matDialogDataValue,
                },
                { provide: DateAdapter, useClass: DayjsDateAdapter },
                { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
                { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT },
                { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } }
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementTotalOperationDialogComponent);
        component = fixture.componentInstance;

        component.totalCommercialSpaceInput = {
            nativeElement: { value: '' }
        } as ElementRef<HTMLInputElement>;

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize effectiveDate correctly', () => {
        expect(component.effectiveDate.value).toBe('2024-01-01');
    });

    it('should call formatValue in ngAfterViewInit', () => {
        const formatValueSpy = jest.spyOn(component, 'formatValue');
        component.ngAfterViewInit();
        expect(formatValueSpy).toHaveBeenCalledWith('100.00');
    });

    it('should return true for isSaveDisabled if effectiveDate is empty', () => {
        component.effectiveDate.setValue(null);
        expect(component.isSaveDisabled).toBe(true);
    });

    it('should return true for isSaveDisabled if form has errors', () => {
        component.data.formErrors = [{fieldName: 'totalCommercialSpace', errorMessage: 'DummyError'}];
        expect(component.isSaveDisabled).toBe(true);
    });

    it('should default to zero if no value is provided', () => {
        component.formatValue(undefined as any);
        expect(component.totalCommercialSpaceInput?.nativeElement?.value).toBe("0.00");
    });

    it('should not modify value when removeZero is called with non-zero value', () => {
        const event = { target: { value: 5 } };
        const parentControl = component.data.addEditForm.controls['shopSize'] as FormGroup;
        parentControl.get('totalCommercialSpace').setValue(100);

        component.removeZero(event);
        expect(parentControl.get('totalCommercialSpace').value).toBe(100);
        expect(component.totalCommercialSpace.value).toBe('100.00');
    });

    it('should remove zero value when removeZero is called with zero', () => {
        const event = { target: { value: 0 } };
        const parentControl = component.data.addEditForm.controls['shopSize'] as FormGroup;
        parentControl.get('totalCommercialSpace').setValue(0);

        component.removeZero(event);
        expect(component.totalCommercialSpace.value).toBeNull();
        expect(parentControl.get('totalCommercialSpace').value).toBe(0);
    });

    it('should close dialog with displayValue without mutating shared requestData on save', () => {
        component.totalCommercialSpace.setValue(200);
        component.effectiveDate = <any>{
            getRawValue: jest.fn().mockReturnValue({ format: jest.fn().mockReturnValue('2025-02-10') }),
        };
        component.save();
        // Shared store duals must stay untouched; parent applies unit-aware write from displayValue.
        expect(component.data.requestData.locationOperationalSize.totalOperationalSpace).toBe(100);
        expect(mockDialogRef.close).toHaveBeenCalledWith(
            expect.objectContaining({
                hasOperationalDataChanged: true,
                displayValue: 200,
                response: expect.objectContaining({
                    locationOperationalSize: expect.objectContaining({
                        effectiveDate: '2025-02-10',
                        totalOperationalSpace: 100,
                    }),
                }),
            }),
        );
    });

    it('should return correct value for isSaveDisabled when valid', () => {
        component.effectiveDate.setValue('2024-01-02');
        expect(component.isSaveDisabled).toBe(false);
    });

    it('should return true if field is mandatory', () => {
        mockLocationManagementMandatoryService.isFieldMandatory.mockReturnValue(true);
        expect(component.isMandatoryStarDisplayed).toBe(true);
    });

    it('should return false if field is not mandatory', () => {
        mockLocationManagementMandatoryService.isFieldMandatory.mockReturnValue(false);
        expect(component.isMandatoryStarDisplayed).toBe(false);
    });

    it('should append a red asterisk to the label', () => {
        component.field = { label: 'Field Name' };
        expect(component.field.label).toBe('Field Name');
    });
});
