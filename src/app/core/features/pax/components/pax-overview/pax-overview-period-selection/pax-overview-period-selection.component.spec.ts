import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxOverviewPeriodSelectionComponent } from './pax-overview-period-selection.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';
import { MONTHLY_GRANULARITY } from 'app/shared/constants/pax-granularity-options.constants';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxWeekNumberFormatPipe } from 'app/shared/pipes/pax-week-format.pipe';
import { PaxLowerYearPipe } from 'app/shared/pipes/pax-lower-year.pipe';

describe('Pax Overview Period Selection Component', () => {
    let fixture: ComponentFixture<PaxOverviewPeriodSelectionComponent>;
    let component: PaxOverviewPeriodSelectionComponent;
    let paramsService: PaxOverviewParamsServiceMock;
    const MINIMUM_PAX_DATE = new Date(2016, 0, 1);
    const PERIOD: IPaxPeriod = { startDate: new Date(), endDate: new Date() };

    class PaxOverviewParamsServiceMock {
        minimumPaxDate = MINIMUM_PAX_DATE;
        storedPeriod: IPaxPeriod;
        storedGranularity = '';
        setStoredGranularity(storedGranularity: string) {
            this.storedGranularity = storedGranularity;
        }
        setStoredPeriod(storedPeriod: IPaxPeriod) {
            this.storedPeriod = storedPeriod;
        }
        getWeekNumberFormat() {
            return '';
        }
        getMinimumPaxDate() {
            return this.minimumPaxDate;
        }
        isLowestYear() {
            return true;
        }
        getStoredGranularity = jest.fn();
        getStoredPeriod = jest.fn();

    }

    beforeEach(async () => {
        paramsService = new PaxOverviewParamsServiceMock();
        await TestBed.configureTestingModule({
            imports: [PaxOverviewPeriodSelectionComponent, PaxWeekNumberFormatPipe, PaxLowerYearPipe],
            providers: [
                { provide: PaxOverviewParamsService, useClass: PaxOverviewParamsServiceMock }
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxOverviewPeriodSelectionComponent);
        component = fixture.componentInstance;
        jest.useFakeTimers().setSystemTime(new Date('2025-06-23T12:00:00Z'));
    });

    afterEach(() => jest.useRealTimers());

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set minimum pax date', () => {
        component.setMinimumPaxDate();
        expect(component.minimumPaxDate).toEqual(MINIMUM_PAX_DATE);
    });

    it('should emit the selected granularity when onGranularityChange is called', () => {
        jest.spyOn(component.granularitySelectionChanged, 'emit');
        component.onGranularityChange(MONTHLY_GRANULARITY);
        expect(component.granularitySelectionChanged.emit).toHaveBeenCalledWith(MONTHLY_GRANULARITY.value);
    });

    it('should emit the period selection on change', () => {
        component.period = PERIOD;
        jest.spyOn(component.periodSelected, 'emit');
        component.emitPeriod();
        expect(component.periodSelected.emit).toHaveBeenCalledWith(PERIOD);
    });


    it('should set the selected period when setDefaultPeriod is called', () => {
        component.selectedGranularity = MONTHLY_GRANULARITY;
        component.setDefaultPeriod();
        expect(component.period).toBeDefined();
    });

    it('should return nothing if selectedGranularity not available', () => {
        const setDefaultPeriodForMonthGranularitySpy = jest.spyOn(component, 'setDefaultPeriodForMonthGranularity');
        const setDefaultPeriodForWeekGranularitySpy = jest.spyOn(component, 'setDefaultPeriodForWeekGranularity');
        component.selectedGranularity = null;
        component.setDefaultPeriod();
        expect(setDefaultPeriodForMonthGranularitySpy).not.toHaveBeenCalled();
        expect(setDefaultPeriodForWeekGranularitySpy).not.toHaveBeenCalled();
    });

    it('should set default weekly period when selectedGranularity is WEEKLY', () => {
        const now = new Date();
        const day = now.getDay();
        const daysSinceMonday = (day + 6) % 7;
        const startOfWeekMonday = new Date(now);
        startOfWeekMonday.setDate(now.getDate() - daysSinceMonday);
        startOfWeekMonday.setHours(0, 0, 0, 0);
        const expectedStartDate = new Date(startOfWeekMonday);
        expectedStartDate.setDate(expectedStartDate.getDate() - 21);
        const expectedEndDate = new Date(startOfWeekMonday);
        expectedEndDate.setDate(expectedEndDate.getDate() + 6);
        expectedStartDate.setHours(0, 0, 0, 0);
        component.selectedGranularity = { value: 'WEEKLY' };
        component.setDefaultPeriod();
        expect(component.period.startDate.toDateString()).toEqual(expectedStartDate.toDateString());
        expect(component.period.endDate.toDateString()).toEqual(expectedEndDate.toDateString());
    });

    it('should blur calendar inputs when visibility hidden', () => {
        component.fromCalendar = { inputfieldViewChild: { nativeElement: document.createElement('input') } } as any;
        component.toCalendar = { inputfieldViewChild: { nativeElement: document.createElement('input') } } as any;
        Object.defineProperty(document, 'visibilityState', {
            value: 'hidden',
            configurable: true
        });
        const blurFrom = jest.spyOn(component.fromCalendar.inputfieldViewChild.nativeElement, 'blur');
        const blurTo = jest.spyOn(component.toCalendar.inputfieldViewChild.nativeElement, 'blur');

        component.handleVisibilityChange();

        expect(blurFrom).toHaveBeenCalled();
        expect(blurTo).toHaveBeenCalled();
    });
    it('should prevent focus if document is visible', () => {
        component.fromCalendar = { inputfieldViewChild: { nativeElement: document.createElement('input') } } as any;
        component.toCalendar = { inputfieldViewChild: { nativeElement: document.createElement('input') } } as any;
        Object.defineProperty(document, 'visibilityState', {
            value: 'visible',
            configurable: true
        });
        const fromEl = component.fromCalendar.inputfieldViewChild.nativeElement as HTMLInputElement;
        const toEl = component.toCalendar.inputfieldViewChild.nativeElement as HTMLInputElement;

        jest.spyOn(fromEl, 'blur');
        jest.spyOn(toEl, 'blur');

        component.ngAfterViewInit();
        const ev = new FocusEvent('focus');
        fromEl.dispatchEvent(ev);
        toEl.dispatchEvent(ev);

        expect(fromEl.blur).toHaveBeenCalled();
        expect(toEl.blur).toHaveBeenCalled();
    });
    it('ngOnInit should call all setup methods', () => {
        const spy1 = jest.spyOn(component, 'setDataGranularity');
        const spy2 = jest.spyOn(component, 'setPeriod');
        const spy3 = jest.spyOn(component, 'emitPeriod');
        const spy4 = jest.spyOn(component, 'emitGranularity');
        const spy5 = jest.spyOn(component, 'setMinimumPaxDate');

        component.ngOnInit();

        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalled();
        expect(spy3).toHaveBeenCalled();
        expect(spy4).toHaveBeenCalled();
        expect(spy5).toHaveBeenCalled();
    });
    it('setDataGranularity uses stored or default granularity', () => {
        paramsService.getStoredGranularity.mockReturnValue('G1');
        component.defaultGranularity = MONTHLY_GRANULARITY;
        component.setDataGranularity();
        expect(component.selectedGranularity).toBe(MONTHLY_GRANULARITY);

        paramsService.getStoredGranularity.mockReturnValue(null);
        component.setDataGranularity();
        expect(component.selectedGranularity).toBe(MONTHLY_GRANULARITY);
    });

    it('setPeriod uses stored or default period', () => {
        const stored = { startDate: new Date(), endDate: new Date() };
        jest.spyOn(component, 'setDefaultPeriod');
        paramsService.getStoredPeriod.mockReturnValue(stored);

        component.setPeriod();
        expect(component.period).toBe(undefined);

        paramsService.getStoredPeriod.mockReturnValue(null);
        component.setPeriod();
        expect(component.setDefaultPeriod).toHaveBeenCalled();
    });
});