import { TestBed } from '@angular/core/testing';
import { IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { moment } from 'app/shared/services/moment-util';
import { OrganicGrowthUtilsService } from './organic-growth-utils.service';

describe('OrganicGrowthUtilsService', () => {
  const PERIODS: IOrganicGrowthPeriod[] = [
    { id: 2, period: 202402 },
    { id: 1, period: 202401 },
    { id: 3, period: 202403 }
  ];

  let service: OrganicGrowthUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrganicGrowthUtilsService]
    });

    service = TestBed.inject(OrganicGrowthUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should sort periods', () => {
    const sortedPeriods = service.sortPeriods([...PERIODS]);

    expect(sortedPeriods.map(period => period.id)).toEqual([3, 2, 1]);
  });

  describe('getDefaultPeriod', () => {
    const mayPeriods: IOrganicGrowthPeriod[] = [
      { id: 10, period: 202604 },
      { id: 11, period: 202605 },
      { id: 12, period: 202606 },
      { id: 13, period: 202607 },
    ];

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return the period matching the current calendar month', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-05-25T12:00:00Z'));

      expect(service.getDefaultPeriod(mayPeriods)).toEqual(mayPeriods[1]);
    });

    it('should not default to a future month when early-exposed months are in the list', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-05-25T12:00:00Z'));

      const result = service.getDefaultPeriod(mayPeriods);

      expect(result?.period).toBe(202605);
      expect(result?.period).toBeLessThanOrEqual(202605);
    });

    it('should default to June when the current calendar month is June', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-06-01T12:00:00Z'));

      expect(service.getDefaultPeriod(mayPeriods)).toEqual(mayPeriods[2]);
    });

    it('should return the latest period at or before the current month when the current month is missing', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-05-25T12:00:00Z'));

      const periodsWithoutMay: IOrganicGrowthPeriod[] = [
        { id: 1, period: 202603 },
        { id: 2, period: 202604 },
        { id: 3, period: 202606 },
        { id: 4, period: 202607 },
      ];

      expect(service.getDefaultPeriod(periodsWithoutMay)).toEqual(periodsWithoutMay[1]);
    });

    it('should return undefined when only future periods are available', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-05-25T12:00:00Z'));

      const futureOnlyPeriods: IOrganicGrowthPeriod[] = [
        { id: 1, period: 202606 },
        { id: 2, period: 202607 },
      ];

      expect(service.getDefaultPeriod(futureOnlyPeriods)).toBeUndefined();
    });

    it('should return the period matching periodId when provided', () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-05-25T12:00:00Z'));

      expect(service.getDefaultPeriod(mayPeriods, 12)).toEqual(mayPeriods[2]);
    });

    it('should return undefined for an empty period list', () => {
      expect(service.getDefaultPeriod([])).toBeUndefined();
    });
  });

  describe('isAfterCutOffDate', () => {
    it('should return true if the current date is strictly after the cutOffDate', () => {
      const pastDate = moment().subtract(30, 'days').format('YYYY-MM-DD');
      const period: IOrganicGrowthPeriod = { ...PERIODS[0], cutOffDate: pastDate };
      expect(service.isAfterCutOffDate(period)).toBe(true);
    });

    it('should return false if the current date is equal to the cutOffDate', () => {
      const today = moment().format('YYYY-MM-DD');
      const period: IOrganicGrowthPeriod = {
        ...PERIODS[0],
        cutOffDate: today
      };
      expect(service.isAfterCutOffDate(period)).toBe(false);
    });

    it('should return false if the current date is before the cutOffDate', () => {
      const futureDate = moment().add(30, 'days').format('YYYY-MM-DD');
      const period: IOrganicGrowthPeriod = {
        ...PERIODS[0],
        cutOffDate: futureDate
      };
      expect(service.isAfterCutOffDate(period)).toBe(false);
    });

    it('should handle null cutOffDate gracefully', () => {
      const period: IOrganicGrowthPeriod = { ...PERIODS[0], cutOffDate: null as any };
      expect(service.isAfterCutOffDate(period)).toBeFalsy();
    });

    it('should handle undefined cutOffDate gracefully', () => {
      const period: IOrganicGrowthPeriod = { ...PERIODS[0], cutOffDate: undefined };
      expect(service.isAfterCutOffDate(period)).toBeFalsy();
    });
  });

  it('should return true if the current date is after the hardCutOffDate', () => {
    const period = PERIODS[0];
    period.hardCutOffDate = '2024-08-25T12:00:00Z';
    expect(service.isAfterHardCutOffDate(period)).toBe(true);
  });

  it('should return false if the current date is before the hardCutOffDate', () => {
    const period = PERIODS[0];
    const today = new Date();
    const tomorrow = today.setDate(today.getDate() + 1);
    period.hardCutOffDate = tomorrow.toString();
    expect(service.isAfterHardCutOffDate(period)).toBe(false);
  });
});
