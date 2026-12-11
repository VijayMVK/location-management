import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewUnmappedSpaceEditComponent } from './location-size-overview-unmapped-space-edit.component';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { LocationSizeOverviewEditableInputComponent } from '../location-size-overview-editable-input/location-size-overview-editable-input.component';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { EditableInputFieldPropertyPipe } from 'app/shared/pipes/editable-input-field-property.pipe';
import { RemoveSpacesPipe } from 'app/shared/pipes/remove-spaces.pipe';
import { GetTooltipPipe } from 'app/shared/pipes/get-tooltip.pipe';
import { GetColorPipe } from 'app/shared/pipes/get-color.pipe';
import { IsShopSizeDisabledPipe } from 'app/shared/pipes/is-shop-size-disabled.pipe';
import { GetDescriptionPipe } from 'app/shared/pipes/get-description.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { IsReasonVisiblePipe } from 'app/shared/pipes/is-reason-visible.pipe';

describe('LocationSizeOverviewUnmappedSpaceEditComponent', () => {
    let component: LocationSizeOverviewUnmappedSpaceEditComponent;
    let fixture: ComponentFixture<LocationSizeOverviewUnmappedSpaceEditComponent>;

    const mockUnmappedSpaceFields: ILocationSizeRightPanelField[] = [
        {
            fieldLabel: 'Balancing Number',
            field: 'unmappedSpace',
            displayedField: 'unmappedSpaceDisplayed',
            reasonField: 'unmappedSpaceReason',
            rgbValue: '#939393',
            onFocus: 'getUnmappedSpaceReasons',
            onBlur: 'onAutocompleteBlur',
            hasStringOptions: true
        }
    ];

    const mockLocationSqmData: ILocationSqmInfo = {
        unmappedSpace: 100,
        unmappedSpaceDisplayed: 100,
        unmappedSpaceReason: null
    } as ILocationSqmInfo;

    const mockPreviousPeriodData: ILocationSqmInfo = {
        unmappedSpace: 75,
        unmappedSpaceDisplayed: 75,
        unmappedSpaceReason: null
    } as ILocationSqmInfo;

    const mockInitialSqmData: ILocationSqmInfo = {
        unmappedSpace: 50,
        unmappedSpaceDisplayed: 50,
        unmappedSpaceReason: null
    } as ILocationSqmInfo;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                FormsModule,
                MatDialogModule,
                MatFormFieldModule,
                MatInputModule,
                MatAutocompleteModule,
                MatIconModule,
                MatButtonModule,
                NoopAnimationsModule,
                LocationSizeOverviewUnmappedSpaceEditComponent,
                LocationSizeOverviewEditableInputComponent,
                EditableInputFieldPropertyPipe,
                IsReasonVisiblePipe,
                RemoveSpacesPipe,
                GetTooltipPipe,
                IsShopSizeDisabledPipe,
                UnitSymbolPipe,
                GetColorPipe,
                GetDescriptionPipe
            ],
            providers: [
                { provide: LocationSizeOverviewEditableInputService, useValue: {} },
                { provide: LocationManagementPermissionsService, useValue: {} },
                { provide: HelperService, useValue: {} },
                { provide: LocationManagementTrackByService, useValue: { trackByField: () => 'test' } }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewUnmappedSpaceEditComponent);
        component = fixture.componentInstance;
        component.unmappedSpaceFields = mockUnmappedSpaceFields;
        component.locationSqmData = mockLocationSqmData;
        component.currentUnitOfMeasure = 'm²';
        component.unmappedSpaceReasonsOptions = ['Reason 1', 'Reason 2'];
        component.previousPeriodLocationSqmData = mockPreviousPeriodData;
        component.initialSqmData = mockInitialSqmData;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should render component without errors', () => {
        expect(fixture.debugElement.nativeElement).toBeTruthy();
    });

    it('should have REASON_RGB_VALUE constant defined', () => {
        expect(component.REASON_RGB_VALUE).toBeDefined();
    });

    it('should have all required services injected', () => {
        expect(component.helperService).toBeDefined();
        expect(component.editableInputService).toBeDefined();
        expect(component.locationManagementPermissionsService).toBeDefined();
        expect(component.locationManagementTrackByService).toBeDefined();
    });

    it('should emit field error event', () => {
        jest.spyOn(component.fieldError, 'emit');
        const event = { field: mockUnmappedSpaceFields[0], error: 'Required' };

        component.onFieldError(event);

        expect(component.fieldError.emit).toHaveBeenCalledWith(event);
    });

    it('should emit get reasons event', () => {
        jest.spyOn(component.getReasons, 'emit');
        const event = { target: { value: 'test' } } as unknown as FocusEvent;

        component.onGetReasons(event);

        expect(component.getReasons.emit).toHaveBeenCalledWith(event);
    });

    it('should clear reason and emit get reasons', () => {
        jest.spyOn(component.getReasons, 'emit');
        const field = mockUnmappedSpaceFields[0];

        component.clearReason(field);

        expect(component.locationSqmData[field.reasonField]).toBeNull();
        expect(component.getReasons.emit).toHaveBeenCalledWith('');
    });

    it('should emit reason change event', () => {
        jest.spyOn(component.reasonChange, 'emit');

        component.onReasonChange();

        expect(component.reasonChange.emit).toHaveBeenCalled();
    });

    describe('onFieldFocus', () => {
        it('should call onGetReasons when field has onFocus', () => {
            jest.spyOn(component, 'onGetReasons');
            const field = mockUnmappedSpaceFields[0];
            const event = new FocusEvent('focus');

            component.onFieldFocus(field, event);

            expect(component.onGetReasons).toHaveBeenCalledWith(event);
        });

        it('should not call onGetReasons when field has no onFocus', () => {
            jest.spyOn(component, 'onGetReasons');
            const field = { ...mockUnmappedSpaceFields[0], onFocus: undefined };
            const event = new FocusEvent('focus');

            component.onFieldFocus(field, event);

            expect(component.onGetReasons).not.toHaveBeenCalled();
        });

        it('should not call onGetReasons when field is null', () => {
            jest.spyOn(component, 'onGetReasons');
            const event = new FocusEvent('focus');

            component.onFieldFocus(null, event);

            expect(component.onGetReasons).not.toHaveBeenCalled();
        });
    });

    describe('onFieldBlur', () => {
        it('should call onAutocompleteBlur when field has onBlur', () => {
            jest.spyOn(component, 'onAutocompleteBlur');
            const field = mockUnmappedSpaceFields[0];
            const event = new FocusEvent('blur');

            component.onFieldBlur(field, event);

            expect(component.onAutocompleteBlur).toHaveBeenCalledWith(field, event);
        });

        it('should not call onAutocompleteBlur when field has no onBlur', () => {
            jest.spyOn(component, 'onAutocompleteBlur');
            const field = { ...mockUnmappedSpaceFields[0], onBlur: undefined };
            const event = new FocusEvent('blur');

            component.onFieldBlur(field, event);

            expect(component.onAutocompleteBlur).not.toHaveBeenCalled();
        });

        it('should not call onAutocompleteBlur when field is null', () => {
            jest.spyOn(component, 'onAutocompleteBlur');
            const event = new FocusEvent('blur');

            component.onFieldBlur(null, event);

            expect(component.onAutocompleteBlur).not.toHaveBeenCalled();
        });
    });

    describe('onAutocompleteBlur', () => {
        beforeEach(() => {
            component.unmappedSpaceReasonsOptions = ['Reason 1', 'Reason 2', 'Reason 3'];
        });

        it('should set reason to null when field has string options and value is not in options', () => {
            const field = mockUnmappedSpaceFields[0];
            component.locationSqmData[field.reasonField] = 'Invalid Reason';
            const event = new FocusEvent('blur');

            component.onAutocompleteBlur(field, event);

            expect(component.locationSqmData[field.reasonField]).toBeNull();
        });

        it('should not change reason when field has string options and value is in options', () => {
            const field = mockUnmappedSpaceFields[0];
            component.locationSqmData[field.reasonField] = 'Reason 1';
            const event = new FocusEvent('blur');

            component.onAutocompleteBlur(field, event);

            expect(component.locationSqmData[field.reasonField]).toBe('Reason 1');
        });

        it('should set reason to null when field has no string options and value is string', () => {
            const field = { ...mockUnmappedSpaceFields[0], hasStringOptions: false };
            component.locationSqmData[field.reasonField] = 'Some String';
            const event = new FocusEvent('blur');

            component.onAutocompleteBlur(field, event);

            expect(component.locationSqmData[field.reasonField]).toBeNull();
        });

        it('should not change reason when field has no string options and value is not string', () => {
            const field = { ...mockUnmappedSpaceFields[0], hasStringOptions: false };
            component.locationSqmData[field.reasonField] = 123;
            const event = new FocusEvent('blur');

            component.onAutocompleteBlur(field, event);

            expect(component.locationSqmData[field.reasonField]).toBe(123);
        });

        it('should handle null field gracefully', () => {
            const event = new FocusEvent('blur');

            expect(() => component.onAutocompleteBlur(null, event)).not.toThrow();
        });

        it('should handle field with different field name', () => {
            const field = { ...mockUnmappedSpaceFields[0], field: 'differentField' };
            const event = new FocusEvent('blur');

            expect(() => component.onAutocompleteBlur(field, event)).not.toThrow();
        });

        it('should handle null options array', () => {
            component.unmappedSpaceReasonsOptions = null;
            const field = mockUnmappedSpaceFields[0];
            component.locationSqmData[field.reasonField] = 'Some Reason';
            const event = new FocusEvent('blur');

            expect(() => component.onAutocompleteBlur(field, event)).not.toThrow();
        });

        it('should handle undefined options array', () => {
            component.unmappedSpaceReasonsOptions = undefined;
            const field = mockUnmappedSpaceFields[0];
            component.locationSqmData[field.reasonField] = 'Some Reason';
            const event = new FocusEvent('blur');

            expect(() => component.onAutocompleteBlur(field, event)).not.toThrow();
        });
    });

});
