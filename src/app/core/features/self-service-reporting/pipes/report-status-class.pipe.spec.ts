import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';
import { ReportStatusClassPipe } from './report-status-class.pipe';

describe('ReportStatusClassPipe', () => {
    let pipe: ReportStatusClassPipe;

    beforeEach(() => {
        pipe = new ReportStatusClassPipe();
    });

    it('should return "active" for PROCESSED status', () => {
        expect(pipe.transform(ReportStatus.PROCESSED)).toBe('active');
    });

    it('should return "inactive" for FAILURE status', () => {
        expect(pipe.transform(ReportStatus.FAILURE)).toBe('inactive');
    });

    it('should return "processing" for PENDING status', () => {
        expect(pipe.transform(ReportStatus.PENDING)).toBe('processing');
    });

    it('should return "processing" for an unknown string value', () => {
        expect(pipe.transform('UNKNOWN_STATUS')).toBe('processing');
    });
});
