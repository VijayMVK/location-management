import { TestBed } from '@angular/core/testing';
import { PaxOverviewParamsService } from './pax-overview-params.service';
import { DatePipe } from '@angular/common';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';
import { PAX_BY_DESTINATION, PAX_BY_DESTINATION_BY_TERMINAL, PAX_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { MONTHLY_GRANULARITY } from 'app/shared/constants/pax-granularity-options.constants';

describe('PaxOverviewParamsService', () => {
    let service: PaxOverviewParamsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [PaxOverviewParamsService, DatePipe]
        });
        service = TestBed.inject(PaxOverviewParamsService);
    });

    describe('getIsMonthlyParam', () => {
        it('should return true if granularity is monthly', () => {
            const granularity: IPaxData = { label: '', id: 1, value: MONTHLY_GRANULARITY.value };
            expect(service.getIsMonthlyParam(granularity)).toBe(true);
        });

        it('should return false if granularity is not monthly', () => {
            const granularity: IPaxData = { label: '', id: 1, value: 'WEEKLY' };
            expect(service.getIsMonthlyParam(granularity)).toBe(false);
        });
    });

    describe('getPeriodParam', () => {
        it('should call getMonthlyPeriodParam if granularity is monthly', () => {
            const period: IPaxPeriod = { startDate: new Date(2023, 0, 1), endDate: new Date(2023, 11, 31) };
            const granularity: IPaxData = { label: '', id: 1, value: MONTHLY_GRANULARITY.value };
            const spy = jest.spyOn(service, 'getMonthlyPeriodParam');
            service.getPeriodParam(period, granularity);
            expect(spy).toHaveBeenCalledWith(period);
        });

        it('should call getWeeklyPeriodParam if granularity is not monthly', () => {
            const period: IPaxPeriod = { startDate: new Date(2023, 0, 1), endDate: new Date(2023, 11, 31) };
            const granularity: IPaxData = { label: '', id: 1, value: 'WEEKLY' };
            const spy = jest.spyOn(service, 'getWeeklyPeriodParam');
            service.getPeriodParam(period, granularity);
            expect(spy).toHaveBeenCalledWith(period);
        });
    });

    describe('getMonthlyPeriodParam', () => {
        it('should return period dates in "yyyyMM" format', () => {
            const period: IPaxPeriod = { startDate: new Date(2023, 0, 1), endDate: new Date(2023, 11, 31) };
            const result = service.getMonthlyPeriodParam(period);
            expect(result).toEqual(['202301', '202312']);
        });
    });

    describe('getWeeklyPeriodParam', () => {
        it('should return period dates in "yyyyWW" format', () => {
            const period: IPaxPeriod = { startDate: new Date(2023, 0, 1), endDate: new Date(2023, 11, 31) };
            const result = service.getWeeklyPeriodParam(period);
            expect(result.length).toBe(2);
        });
    });

    describe('getWeekNumberFormat', () => {
        it('should return formatted week number with leading zero', () => {
            const date = new Date(2023, 0, 5);
            const result = service.getWeekNumberFormat(date);
            expect(result).toMatch("'Week' 01/2023");
        });
    });

    describe('getIsPaxByTerminalParam', () => {
        it('should return true if paxDataType is PAX_BY_TERMINAL', () => {
            const paxDataType: IPaxData = { label: '', id: 1, value: PAX_BY_TERMINAL.value };
            expect(service.getIsPaxByTerminalParam(paxDataType)).toBe(true);
        });

        it('should return false if paxDataType is not PAX_BY_TERMINAL', () => {
            const paxDataType: IPaxData = { label: '', id: 1, value: 'OTHER_TYPE' };
            expect(service.getIsPaxByTerminalParam(paxDataType)).toBe(false);
        });
    });

    describe('shouldExportByMainShop', () => {
        [
            { paxDataType: PAX_BY_TERMINAL, expected: true },
            { paxDataType: PAX_BY_DESTINATION_BY_TERMINAL, expected: true },
            { paxDataType: PAX_BY_DESTINATION, expected: false },
            { paxDataType: undefined, expected: false }
        ].forEach(({ paxDataType, expected }) => {
            it(`should return ${expected} for paxDataType ${paxDataType?.value}`, () => {
                expect(service.shouldExportByMainShop(paxDataType)).toBe(expected);
            });
        });
    });

    describe('getStoredPeriod and setStoredPeriod', () => {
        it('should store and retrieve the period', () => {
            const period: IPaxPeriod = { startDate: new Date(2023, 0, 1), endDate: new Date(2023, 11, 31) };
            service.setStoredPeriod(period);
            expect(service.getStoredPeriod()).toEqual(period);
        });
    });

    describe('getStoredGranularity and setStoredGranularity', () => {
        it('should store and retrieve the granularity', () => {
            const granularity = 'MONTHLY';
            service.setStoredGranularity(granularity);
            expect(service.getStoredGranularity()).toBe(granularity);
        });
    });

    describe('isLowestYear', () => {
        it('should return true if calendar year equals minimumPaxDate year', () => {
            const mockCalendar = { currentYear: 2016 } as any;
            expect(service.isLowestYear(mockCalendar)).toBe(true);
        });

        it('should return false if calendar year does not equal minimumPaxDate year', () => {
            const mockCalendar = { currentYear: 2020 } as any;
            expect(service.isLowestYear(mockCalendar)).toBe(false);
        });
    });
});
