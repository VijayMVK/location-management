import { LoyaltyExternalUrlPipe } from './loyalty-external-url.pipe';

describe('LoyaltyExternalUrlPipe', () => {
    let pipe: LoyaltyExternalUrlPipe;

    beforeEach(() => {
        pipe = new LoyaltyExternalUrlPipe();
    });

    it('should return null for empty values', () => {
        expect(pipe.transform('')).toBeNull();
        expect(pipe.transform('   ')).toBeNull();
        expect(pipe.transform(null)).toBeNull();
        expect(pipe.transform(undefined)).toBeNull();
    });

    it('should return http and https URLs unchanged', () => {
        expect(pipe.transform('http://maps.google.com')).toBe('http://maps.google.com');
        expect(pipe.transform('https://maps.google.com')).toBe('https://maps.google.com');
    });

    it('should prepend https for www and other URLs', () => {
        expect(pipe.transform('www.maps.google.com')).toBe('https://www.maps.google.com');
        expect(pipe.transform('maps.google.com')).toBe('https://maps.google.com');
    });
});
