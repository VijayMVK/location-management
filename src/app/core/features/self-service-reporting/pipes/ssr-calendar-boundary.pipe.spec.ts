import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';
import { SSRCalendarBoundaryPipe } from './ssr-calendar-boundary.pipe';

describe('SSRCalendarBoundaryPipe', () => {
    let pipe: SSRCalendarBoundaryPipe;
    let mockContext: Partial<ReportConfigurationComponent>;

    beforeEach(() => {
        pipe = new SSRCalendarBoundaryPipe();

        mockContext = {
            getFieldValue: jest.fn(),
            currentDate: new Date('2025-04-22')
        };
    });

    it('should return startDate from context.getFieldValue', () => {
        (mockContext.getFieldValue as jest.Mock).mockReturnValue('2024-01-01');

        const result = pipe.transform('startDate', mockContext as ReportConfigurationComponent);
        expect(mockContext.getFieldValue).toHaveBeenCalledWith('startDate');
        expect(result).toBe('2024-01-01');
    });

    it('should return endDate from context.getFieldValue', () => {
        (mockContext.getFieldValue as jest.Mock).mockReturnValue('2024-12-31');

        const result = pipe.transform('endDate', mockContext as ReportConfigurationComponent);
        expect(mockContext.getFieldValue).toHaveBeenCalledWith('endDate');
        expect(result).toBe('2024-12-31');
    });

    it('should return currentDate from context', () => {
        const result = pipe.transform('currentDate', mockContext as ReportConfigurationComponent);
        expect(result).toEqual(new Date('2025-04-22'));
    });

    it('should return ogMaxDate from context', () => {
        const ogMaxDate = new Date('2026-12-01');
        mockContext.ogMaxDate = ogMaxDate;
        const result = pipe.transform('ogMaxDate', mockContext as ReportConfigurationComponent);
        expect(result).toEqual(ogMaxDate);
    });

    it('should return ogMinDate from context', () => {
        const ogMinDate = new Date('2024-01-01');
        mockContext.ogMinDate = ogMinDate;
        const result = pipe.transform('ogMinDate', mockContext as ReportConfigurationComponent);
        expect(result).toEqual(ogMinDate);
    });

    it('should return ogFromMaxDate from context.getOgFromMaxDate', () => {
        const ogFromMaxDate = new Date('2026-10-01');
        mockContext.getOgFromMaxDate = jest.fn().mockReturnValue(ogFromMaxDate);
        const result = pipe.transform('ogFromMaxDate', mockContext as ReportConfigurationComponent);
        expect(mockContext.getOgFromMaxDate).toHaveBeenCalled();
        expect(result).toEqual(ogFromMaxDate);
    });

    it('should return null for unknown boundary', () => {
        const result = pipe.transform('invalidKey', mockContext as ReportConfigurationComponent);
        expect(result).toBeNull();
    });
});
