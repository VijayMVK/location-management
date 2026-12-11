import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeRightPanelDataContentComponent } from './location-size-right-panel-data-content.component';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { LOCATION_TYPES } from 'app/shared/constants/location-management-form.constants';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { IsTradingOrNonTradingAreaPipe } from 'app/shared/pipes/is-trading-or-non-trading-area.pipe';
import { GetColorPipe } from 'app/shared/pipes/get-color.pipe';

describe('LocationSizeRightPanelDataContentComponent', () => {
    let component: LocationSizeRightPanelDataContentComponent;
    let fixture: ComponentFixture<LocationSizeRightPanelDataContentComponent>;
    let trackByService: LocationManagementTrackByService;

    beforeEach(async () => {
        trackByService = new LocationManagementTrackByService();

        await TestBed.configureTestingModule({
            imports: [MatTooltipModule, NoopAnimationsModule, MatIconModule, LocationSizeRightPanelDataContentComponent, UnitSymbolPipe, IsTradingOrNonTradingAreaPipe, GetColorPipe],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationManagementTrackByService, useValue: trackByService }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeRightPanelDataContentComponent);
        component = fixture.componentInstance;
        component.locationSqmData = {
            location: {
                locationType: LOCATION_TYPES.TRADING_AREA,
            },
        } as any;
        component.unitOfMeasure = 'sqm';
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize locationSizeOtherFohFields, locationSizeBohFields, and locationSizeUnmappedSpaceFields in ngOnInit', () => {
        expect(component.locationSizeOtherFohFields).toEqual(OTHER_FOH_FIELDS);
        expect(component.locationSizeBohFields).toEqual(BOH_FIELDS);
        expect(component.locationSizeUnmappedSpaceFields).toEqual(UNMAPPED_SPACE_FIELDS);
    });

});
