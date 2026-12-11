import { LookupSelectedPipe } from './lookup-selected.pipe';
import { ILookup } from 'app/shared/models/lookup.model';

describe('LookupSelectedPipe', () => {
    let pipe: LookupSelectedPipe;

    beforeEach(() => {
        pipe = new LookupSelectedPipe();
    });

    it('should return true when item is in selected values', () => {
        const selectedValues: ILookup[] = [
            { id: 1, code: 'Avios' },
            { id: 3, code: 'KrisFlyer' }
        ];

        expect(pipe.transform(selectedValues, { id: 1, code: 'Avios' })).toBe(true);
    });

    it('should return false when item is not in selected values', () => {
        const selectedValues: ILookup[] = [{ id: 1, code: 'Avios' }];

        expect(pipe.transform(selectedValues, { id: 3, code: 'KrisFlyer' })).toBe(false);
    });

    it('should return false when selected values are empty', () => {
        expect(pipe.transform([], { id: 1, code: 'Avios' })).toBe(false);
    });

    it('should return false when selected values are null or undefined', () => {
        expect(pipe.transform(null, { id: 1, code: 'Avios' })).toBe(false);
        expect(pipe.transform(undefined, { id: 1, code: 'Avios' })).toBe(false);
    });
});
