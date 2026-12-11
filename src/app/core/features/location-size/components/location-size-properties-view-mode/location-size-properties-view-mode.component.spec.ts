import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { LocationSizePropertiesViewModeComponent } from './location-size-properties-view-mode.component';
import { ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { GetDescriptionPipe } from 'app/shared/pipes/get-description.pipe';

describe('LocationSizePropertiesViewModeComponent', () => {
    let component: LocationSizePropertiesViewModeComponent;
    let fixture: ComponentFixture<LocationSizePropertiesViewModeComponent>;

    const mockProperties: ILocationSizeValue[] = [
        {
            id: 1,
            sizeId: 100,
            property: {
                id: 1,
                name: 'Marketing/Promotions',
                type: 'Other',
                uiRank: 2,
                visible: true,
                total: false
            },
            propertyValue: 99.5
        },
        {
            id: 2,
            sizeId: 100,
            property: {
                id: 2,
                name: 'Cash/POS',
                type: 'Other',
                uiRank: 3,
                visible: true,
                total: false
            },
            propertyValue: 100.25
        }
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LocationSizePropertiesViewModeComponent, UnitSymbolPipe, GetDescriptionPipe],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizePropertiesViewModeComponent);
        component = fixture.componentInstance;
        component.properties = mockProperties;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with empty properties array', () => {
        const newComponent = new LocationSizePropertiesViewModeComponent();
        expect(newComponent.properties).toEqual([]);
        expect(newComponent.unitOfMeasure).toEqual(undefined);
    });
});
