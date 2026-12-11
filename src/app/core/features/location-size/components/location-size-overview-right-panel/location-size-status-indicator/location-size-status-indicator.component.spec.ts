import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeStatusIndicatorComponent } from './location-size-status-indicator.component';
import { DATA_ACCURACY_STATUS } from 'app/shared/constants/location-size-data-accuracy-status.constants';
import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeStatusIndicatorComponent', () => {
    let component: LocationSizeStatusIndicatorComponent;
    let fixture: ComponentFixture<LocationSizeStatusIndicatorComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, LocationSizeStatusIndicatorComponent],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeStatusIndicatorComponent);
        component = fixture.componentInstance;
    });

    it('should initialize with default values', () => {
        fixture.detectChanges();
        expect(component._dataAccuracyStatus).toBe(DATA_ACCURACY_STATUS.UNVERIFIED);
        expect(component._dataAccuracyStatusClass).toBe(DATA_ACCURACY_STATUS.UNVERIFIED.toLocaleLowerCase());
    });

    it('should set _dataAccuracyStatus and _dataAccuracyStatusClass correctly when valid input is provided', () => {
        const validStatus = 'VALID';
        const validClass = 'valid-class';
        component.dataAccuracyStatus = validStatus;
        component.dataAccuracyStatusClass = validClass;
        fixture.detectChanges();
        expect(component._dataAccuracyStatus).toBe(validStatus);
        expect(component._dataAccuracyStatusClass).toBe(validClass);
    });

    it('should fallback to default values if undefined is passed as input', () => {
        component.dataAccuracyStatus = undefined;
        component.dataAccuracyStatusClass = undefined;
        fixture.detectChanges();
        expect(component._dataAccuracyStatus).toBe(DATA_ACCURACY_STATUS.UNVERIFIED);
        expect(component._dataAccuracyStatusClass).toBe(DATA_ACCURACY_STATUS.UNVERIFIED.toLocaleLowerCase());
    });

    it('should fallback to default values if null is passed as input', () => {
        component.dataAccuracyStatus = null;
        component.dataAccuracyStatusClass = null;
        fixture.detectChanges();
        expect(component._dataAccuracyStatus).toBe(DATA_ACCURACY_STATUS.UNVERIFIED);
        expect(component._dataAccuracyStatusClass).toBe(DATA_ACCURACY_STATUS.UNVERIFIED.toLocaleLowerCase());
    });
});
