import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitOfMeasureComponent } from './units-of-measure.component';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { UnitsOfMeasureService } from './units-of-measure.service';
import { of } from 'rxjs';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { SQM_VALUE, UNITS_OF_MEASURE } from 'app/shared/constants/units-of-measure.constants';
import { UnitsOfMeasureBroadcastService } from './units-of-measure-broadcast.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('UnitsOfMeasureComponent', () => {
    let component: UnitOfMeasureComponent;
    let fixture: ComponentFixture<UnitOfMeasureComponent>;
    let unitsOfMeasureService: UnitsOfMeasureService;
    let unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UnitOfMeasureComponent, NoopAnimationsModule],
            providers:[provideHttpClient(), provideHttpClientTesting()]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(UnitOfMeasureComponent);
        component = fixture.componentInstance;
        unitsOfMeasureService = TestBed.inject(UnitsOfMeasureService);
        unitsOfMeasureBroadcastService = TestBed.inject(UnitsOfMeasureBroadcastService);

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should get unit of measure on init', () => {
        const getUnitOfMeasureSpy = jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure');

        component.ngOnInit();

        expect(getUnitOfMeasureSpy).toHaveBeenCalled();
    });

    it('should set selected value when getting units of measure', () => {
        jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({body: SQM_VALUE})));

        component.ngOnInit();

        expect(component.selectedValue).toEqual({ label: 'Square meters (m<sup>2</sup>)', value: SQM_VALUE });
    });

    it('should set forbidUnitOfMeasureChange when emitted', () => {
        jest.spyOn(unitsOfMeasureBroadcastService, 'onForbidUnitOfMeasureChange').mockReturnValue(of(true));

        component.ngOnInit();

        expect(component.forbidUnitOfMeasureChange).toBe(true);
    });

    it('should emit unit of measure changed on selection change', () => {
        jest.spyOn(unitsOfMeasureService, 'saveUnitOfMeasure').mockReturnValue(of(null));
        const emitUnitOfMeasureChangesSpy = jest.spyOn(unitsOfMeasureBroadcastService, 'emitUnitOfMeasureChanged');
        component.selectedValue = UNITS_OF_MEASURE[0];

        component.onSelectionChange();

        expect(emitUnitOfMeasureChangesSpy).toHaveBeenCalled();
    });

    it('should clean up subscriptions on destroy', () => {
        const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');
        const completeSpy = jest.spyOn(component.unsubscribe$, 'complete');
        component.ngOnDestroy();
        expect(unsubscribeSpy).toHaveBeenCalled();
        expect(completeSpy).toHaveBeenCalled();
    });
});
