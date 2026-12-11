import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeHeaderOverviewComponent } from './location-size-overview-header.component';
import { MatIconModule } from '@angular/material/icon';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';

describe('LocationSizeHeaderOverviewComponent', () => {
    let component: LocationSizeHeaderOverviewComponent;
    let fixture: ComponentFixture<LocationSizeHeaderOverviewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MatIconModule, LocationSizeHeaderOverviewComponent, UnitSymbolPipe],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeHeaderOverviewComponent);
        component = fixture.componentInstance;
        component.locationSqmData = { totalSqm: 100 };
        component.selectedLocation = { dataAccuracyStatus: 'accurate' };
        component.currentUnitOfMeasure = 'sqm';
        component.displayedDifference = '+5%';
        component.displayedDifferenceClass = 'positive';
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should accept @Input values', () => {
        expect(component.selectedLocation.dataAccuracyStatus).toBe('accurate');
        expect(component.currentUnitOfMeasure).toBe('sqm');
        expect(component.displayedDifference).toBe('+5%');
        expect(component.displayedDifferenceClass).toBe('positive');
    });
});
