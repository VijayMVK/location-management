import { LocationSizeWarningPipe } from './location-size-warning.pipe';

describe('LocationSizeWarningPipe', () => {
    const pipe = new LocationSizeWarningPipe();

    it('should return true when commercial space exists but sqm is not a number', () => {
        expect(pipe.transform({ totalCommercialSpace: 100, totalSqm: 'N/A' })).toBe(true);
    });

    it('should return true when numeric values differ', () => {
        expect(pipe.transform({ totalCommercialSpace: 100, totalSqm: 90 })).toBe(true);
    });

    it('should return false when values match', () => {
        expect(pipe.transform({ totalCommercialSpace: 100, totalSqm: 100 })).toBe(false);
    });

    it('should return false for null location', () => {
        expect(pipe.transform(null)).toBe(false);
    });

    it('should return true when numeric commercial space is zero but sqm differs', () => {
        expect(pipe.transform({ totalCommercialSpace: 0, totalSqm: 10 })).toBe(true);
    });

    it('should return false when commercial space is null', () => {
        expect(pipe.transform({ totalCommercialSpace: null, totalSqm: 10 })).toBe(false);
    });
});
