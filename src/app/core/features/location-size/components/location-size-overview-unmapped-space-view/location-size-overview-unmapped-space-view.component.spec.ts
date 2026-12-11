import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewUnmappedSpaceViewComponent } from './location-size-overview-unmapped-space-view.component';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';

describe('LocationSizeOverviewUnmappedSpaceViewComponent', () => {
    let component: LocationSizeOverviewUnmappedSpaceViewComponent;
    let fixture: ComponentFixture<LocationSizeOverviewUnmappedSpaceViewComponent>;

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

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MatIconModule,
                MatTooltipModule,
                NoopAnimationsModule,
                LocationSizeOverviewUnmappedSpaceViewComponent,
                UnitSymbolPipe
            ],
            providers: [
                { provide: LocationManagementTrackByService, useValue: { trackByField: () => 'test' } }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewUnmappedSpaceViewComponent);
        component = fixture.componentInstance;
        component.unmappedSpaceFields = mockUnmappedSpaceFields;
        component.locationSqmData = mockLocationSqmData;
        component.unitOfMeasure = 'm²';
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should render component without errors', () => {
        expect(fixture.debugElement.nativeElement).toBeTruthy();
    });

    it('should have UNMAPPED_SPACE_FORMULA_TOOLTIP constant defined', () => {
        expect(component.UNMAPPED_SPACE_FORMULA_TOOLTIP).toBeDefined();
    });

    it('should have LocationManagementTrackByService injected', () => {
        expect(component.locationManagementTrackByService).toBeDefined();
    });

    it('should display unmapped space total correctly', () => {
        const compiled = fixture.debugElement.nativeElement;
        const unmappedSpaceText = compiled.textContent;
        expect(unmappedSpaceText).toContain('Unmapped Space:');
        expect(unmappedSpaceText).toContain('100.00');
    });

    it('should display field labels correctly', () => {
        const compiled = fixture.debugElement.nativeElement;
        const fieldLabel = compiled.textContent;
        expect(fieldLabel).toContain('Balancing Number:');
    });

    it('should handle null unmapped space data', () => {
        component.locationSqmData = { ...mockLocationSqmData, unmappedSpace: null };
        fixture.detectChanges();
        
        const compiled = fixture.debugElement.nativeElement;
        const unmappedSpaceText = compiled.textContent;
        expect(unmappedSpaceText).toContain('0.00');
    });

    it('should handle undefined unmapped space data', () => {
        component.locationSqmData = { ...mockLocationSqmData, unmappedSpace: undefined };
        fixture.detectChanges();
        
        const compiled = fixture.debugElement.nativeElement;
        const unmappedSpaceText = compiled.textContent;
        expect(unmappedSpaceText).toContain('0.00');
    });
});
