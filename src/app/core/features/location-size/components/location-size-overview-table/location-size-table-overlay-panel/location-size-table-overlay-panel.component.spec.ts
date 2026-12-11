import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeTableOverlayPanelComponent } from './location-size-table-overlay-panel.component';
import { EXCLUDED_LOCATIONS_DESCRIPTION, INACTIVE_SHOPS_FILTERS } from 'app/shared/constants/location-management-messages.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeTableOverlayPanelComponent', () => {
    let component: LocationSizeTableOverlayPanelComponent;
    let fixture: ComponentFixture<LocationSizeTableOverlayPanelComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [LocationSizeTableOverlayPanelComponent]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeTableOverlayPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have EXCLUDED_LOCATIONS_DESCRIPTION defined', () => {
        expect(component.EXCLUDED_LOCATIONS_DESCRIPTION).toBe(EXCLUDED_LOCATIONS_DESCRIPTION);
    });

    it('should have INACTIVE_SHOPS_FILTERS defined', () => {
        expect(component.INACTIVE_SHOPS_FILTERS).toBe(INACTIVE_SHOPS_FILTERS);
    });
});
