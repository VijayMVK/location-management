import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { IsReasonVisiblePipe } from './is-reason-visible.pipe';

describe('IsReasonVisiblePipe', () => {
    let pipe: IsReasonVisiblePipe;

    const mockLocationSqmData: ILocationSqmInfo = {
        unmappedSpace: 100,
        unmappedSpaceDisplayed: 100,
        unmappedSpaceReason: null
    };

    const mockInitialSqmData: ILocationSqmInfo = {
        unmappedSpace: 50,
        unmappedSpaceDisplayed: 50,
        unmappedSpaceReason: null
    };

    const mockPreviousPeriodData: ILocationSqmInfo = {
        unmappedSpace: 75,
        unmappedSpaceDisplayed: 75,
        unmappedSpaceReason: null
    };

    beforeEach(() => {
        pipe = new IsReasonVisiblePipe();
    });

    it('should create', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return true when no previous period data exists', () => {
        const result = pipe.transform(100, 'unmappedSpace', mockLocationSqmData, null, mockInitialSqmData);
        expect(result).toBe(true);
    });

    it('should return true when unmapped space has changed', () => {
        const result = pipe.transform(100, 'unmappedSpace', mockLocationSqmData, mockPreviousPeriodData, mockInitialSqmData);
        expect(result).toBe(true);
    });

    it('should return false when unmapped space has not changed', () => {
        const unchangedData = { ...mockInitialSqmData };
        const result = pipe.transform(50, 'unmappedSpace', unchangedData, mockPreviousPeriodData, mockInitialSqmData);
        expect(result).toBe(false);
    });

    it('should return false for non-unmapped space panel sections', () => {
        const result = pipe.transform(100, 'otherSection', mockLocationSqmData, mockPreviousPeriodData, mockInitialSqmData);
        expect(result).toBe(false);
    });

    it('should return false when unmapped space is null', () => {
        const nullUnmappedSpaceData = { ...mockLocationSqmData, unmappedSpace: null };
        const result = pipe.transform(null, 'unmappedSpace', nullUnmappedSpaceData, mockPreviousPeriodData, mockInitialSqmData);
        expect(result).toBeFalsy();
    });
});
