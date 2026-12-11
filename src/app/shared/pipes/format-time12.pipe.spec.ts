import { FormatTime12Pipe } from './format-time12.pipe';

describe('FormatTime12Pipe', () => {
    let pipe: FormatTime12Pipe;

    beforeEach(() => {
        pipe = new FormatTime12Pipe();
    });

    it('should convert morning time correctly', () => {
        expect(pipe.transform('09:15')).toBe('09:15 AM');
    });

    it('should convert afternoon time correctly', () => {
        expect(pipe.transform('14:05')).toBe('02:05 PM');
    });

    it('should convert midnight (00:00) correctly', () => {
        expect(pipe.transform('00:00')).toBe('12:00 AM');
    });

    it('should convert noon (12:00) correctly', () => {
        expect(pipe.transform('12:00')).toBe('12:00 PM');
    });

    it('should handle empty string input', () => {
        expect(pipe.transform('')).toBe('');
    });

    it('should handle null input', () => {
        expect(pipe.transform(null)).toBe(null);
    });

    it('should handle undefined input', () => {
        expect(pipe.transform(undefined)).toBe(undefined);
    });
});
