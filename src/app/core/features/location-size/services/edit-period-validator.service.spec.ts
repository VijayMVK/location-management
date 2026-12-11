import { EditPeriodValidatorService } from './edit-period-validator.service';

jest.mock('ngx-bootstrap/chronos', () => {
    return {
        getFirstDayOfMonth: jest.fn(() => new Date(2025, 8, 1)),
    };
});

jest.mock('app/shared/constants/datepicker-formats.constants', () => {
    return {
        resetTime: jest.fn((d: Date) => {
            if (!(d instanceof Date)) return d;
            d.setHours(0, 0, 0, 0);
            return d;
        }),
    };
});

describe('EditPeriodValidatorService (Jest)', () => {
    let service: EditPeriodValidatorService;

    const CURRENT_PERIOD = new Date(2025, 8, 1); // mocked "today"

    beforeEach(() => {
        jest.clearAllMocks();
        service = new EditPeriodValidatorService();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('disables editing for a past period and returns past tooltip', () => {
        const pastPeriod = new Date(2025, 7, 1); // August 1, 2025
        expect(service.isEditDisabled(pastPeriod)).toBe(true);
        expect(service.getEditTooltip(pastPeriod)).toBe('Editing in the past is not allowed');
    });

    it('allows editing for the current period and returns default tooltip', () => {
        const currentPeriod = new Date(CURRENT_PERIOD); // September 1, 2025
        expect(service.isEditDisabled(currentPeriod)).toBe(false);
        expect(service.getEditTooltip(currentPeriod)).toBe('Edit Location Size');
    });

    it('allows editing for exactly one year in advance', () => {
        const oneYearAhead = new Date(2026, 8, 1); // September 1, 2026
        expect(service.isEditDisabled(oneYearAhead)).toBe(false);
        expect(service.getEditTooltip(oneYearAhead)).toBe('Edit Location Size');
    });

    it('disables editing for more than a year in advance', () => {
        const moreThanOneYear = new Date(2026, 8, 2); // September 2, 2026
        expect(service.isEditDisabled(moreThanOneYear)).toBe(true);
        expect(service.getEditTooltip(moreThanOneYear)).toBe('Editing more than a year in advance is not allowed.');
    });

    it('prioritizes "past" tooltip defensively', () => {
        const olderDate = new Date(2024, 0, 1); // January 1, 2024
        expect(service.getEditTooltip(olderDate)).toBe('Editing in the past is not allowed');
    });
});
