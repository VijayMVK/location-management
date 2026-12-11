import { AllLookupsSelectedPipe } from './all-lookups-selected.pipe';
import { ILookup } from 'app/shared/models/lookup.model';

describe('AllLookupsSelectedPipe', () => {
    let pipe: AllLookupsSelectedPipe;

    beforeEach(() => {
        pipe = new AllLookupsSelectedPipe();
    });

    it('should return true when all options are selected', () => {
        const allOptions: ILookup[] = [
            { id: 1, code: 'Avios' },
            { id: 3, code: 'KrisFlyer' }
        ];

        expect(pipe.transform(allOptions, allOptions)).toBe(true);
    });

    it('should return false when selected values have same length but different items', () => {
         const allOptions: ILookup[] = [
             { id: 1, code: 'Avios' },
             { id: 3, code: 'KrisFlyer' }
         ];
         const selectedValues: ILookup[] = [
             { id: 1, code: 'Avios' },
             { id: 2, code: 'Radisson Rewards' }
         ];
         expect(pipe.transform(selectedValues, allOptions)).toBe(false);
     });

    it('should return false when only some options are selected', () => {
        const allOptions: ILookup[] = [
            { id: 1, code: 'Avios' },
            { id: 3, code: 'KrisFlyer' }
        ];
        const selectedValues: ILookup[] = [{ id: 1, code: 'Avios' }];

        expect(pipe.transform(selectedValues, allOptions)).toBe(false);
    });

    it('should return false when no options are selected', () => {
        const allOptions: ILookup[] = [{ id: 1, code: 'Avios' }];

        expect(pipe.transform([], allOptions)).toBe(false);
    });

    it('should return false when selected values or options are null or undefined', () => {
        const allOptions: ILookup[] = [{ id: 1, code: 'Avios' }];

        expect(pipe.transform(null, allOptions)).toBe(false);
        expect(pipe.transform(undefined, allOptions)).toBe(false);
        expect(pipe.transform(allOptions, null)).toBe(false);
        expect(pipe.transform(allOptions, undefined)).toBe(false);
    });
});
