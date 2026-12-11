import { LookupCodesPipe } from './lookup-codes.pipe';

describe('LookupCodesPipe', () => {
    let pipe: LookupCodesPipe;

    beforeEach(() => {
        pipe = new LookupCodesPipe();
    });

    it('should join lookup codes with comma and space', () => {
        expect(pipe.transform([
            { id: 1, code: 'Avios' },
            { id: 3, code: 'KrisFlyer' }
        ])).toBe('Avios, KrisFlyer');
    });

    it('should return empty string for null, undefined, or empty array', () => {
        expect(pipe.transform(null)).toBe('');
        expect(pipe.transform(undefined)).toBe('');
        expect(pipe.transform([])).toBe('');
    });
});
