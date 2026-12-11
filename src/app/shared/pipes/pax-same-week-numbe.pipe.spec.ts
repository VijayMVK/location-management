import { PaxSameWeekNumberPipe } from './pax-same-week-number.pipe';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';
import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';

describe('PaxSameWeekNumberPipe', () => {
    let pipe: PaxSameWeekNumberPipe;
    let paxOverviewParamsServiceMock: jest.Mocked<PaxOverviewParamsService>;
    let datePipeMock: jest.Mocked<DatePipe>;

    beforeEach(() => {
        // Mock DatePipe
        datePipeMock = { transform: jest.fn() } as any;

        // Create a full mock of PaxOverviewParamsService
        paxOverviewParamsServiceMock = {
            storedPeriod: {} as any,  // Mock the storedPeriod (or any structure you expect)
            storedGranularity: {},  // Mock the storedGranularity (or any structure you expect)
            minimumPaxDate: new Date(2016, 0, 1),  // Mock the minimumPaxDate
            getIsMonthlyParam: jest.fn(),  // Mock getIsMonthlyParam
            getPeriodParam: jest.fn(),  // Mock getPeriodParam if needed
            getMonthlyPeriodParam: jest.fn(),  // Mock getMonthlyPeriodParam if needed
            getWeeklyPeriodParam: jest.fn(),  // Mock getWeeklyPeriodParam if needed
            getWeekNumberFormat: jest.fn(),  // Mock getWeekNumberFormat if needed
            updateCornerCaseDates: jest.fn(),  // Mock updateCornerCaseDates if needed
            shouldExportByMainShop: jest.fn(),  // Mock shouldExportByMainShop if needed
            getIsPaxByTerminalParam: jest.fn(),  // Mock getIsPaxByTerminalParam if needed
            isLowestYear: jest.fn(),  // Mock isLowestYear if needed
            hasTheSameWeekNumber: jest.fn(),  // Mock hasTheSameWeekNumber if needed
            getStoredPeriod: jest.fn(),  // Mock getStoredPeriod if needed
            setStoredPeriod: jest.fn(),  // Mock setStoredPeriod if needed
            getStoredGranularity: jest.fn(),  // Mock getStoredGranularity if needed
            setStoredGranularity: jest.fn(),  // Mock setStoredGranularity if needed
            datePipe: datePipeMock,  // Provide the mocked DatePipe
        };

        TestBed.configureTestingModule({
            providers: [PaxSameWeekNumberPipe, {provide: PaxOverviewParamsService, useValue: paxOverviewParamsServiceMock}]
        }).compileComponents();

        pipe = TestBed.inject(PaxSameWeekNumberPipe);
    });

    it('should return false if calendarDate is not provided', () => {
        const result = pipe.transform(null, new Date());
        expect(result).toBe(false);
    });

    it('should return false if periodDate is not provided', () => {
        const result = pipe.transform(new Date(), null);
        expect(result).toBe(false);
    });

    it('should return false if both calendarDate and periodDate are not provided', () => {
        const result = pipe.transform(null, null);
        expect(result).toBe(false);
    });

    it('should return true if hasTheSameWeekNumber returns true', () => {
        // Mock the method to return true
        paxOverviewParamsServiceMock.hasTheSameWeekNumber.mockReturnValue(true);

        const result = pipe.transform(new Date(), new Date());
        expect(result).toBe(true);
        expect(paxOverviewParamsServiceMock.hasTheSameWeekNumber).toHaveBeenCalledWith(expect.any(Date), expect.any(Date));
    });

    it('should return false if hasTheSameWeekNumber returns false', () => {
        // Mock the method to return false
        paxOverviewParamsServiceMock.hasTheSameWeekNumber.mockReturnValue(false);

        const result = pipe.transform(new Date(), new Date());
        expect(result).toBe(false);
        expect(paxOverviewParamsServiceMock.hasTheSameWeekNumber).toHaveBeenCalledWith(expect.any(Date), expect.any(Date));
    });
});
