import { IsFieldDisabledTransit } from "app/core/features/configuration/transit-locations/pipes/field-disabled-transit.pipe";

describe('IsFieldDisabledTransit', () => {
    let pipe: IsFieldDisabledTransit;

    beforeEach(() => {
        pipe = new IsFieldDisabledTransit();
    });

    it('should return true if field is "cities" and control is disabled', () => {
        const result = pipe.transform('cities', true, null);
        expect(result).toBe(true);
    });

    it('should return true if field is "cities" and "country" has no value', () => {
        const result = pipe.transform('cities', false, null);
        expect(result).toBe(true);
    });

    it('should return false if field is "cities" is enabled and "country" has value', () => {
        const result = pipe.transform('cities', false, 'value');
        expect(result).toBe(false);
    });

    it('should return false if field is "terminals"', () => {
        const result = pipe.transform('terminals', false, null);
        expect(result).toBe(false);
    });

    it('should return true if control for given field is disabled (default case)', () => {
        const result = pipe.transform('name', true, null);
        expect(result).toBe(true);
    });

    it('should return false if control for given field is enabled (default case)', () => {
        const result = pipe.transform('name', false, null);
        expect(result).toBe(false);
    });

    it('should use isDisabled for description (true)', () => {
        const result = pipe.transform('description', true, 'any');
        expect(result).toBe(true);
    });

    it('should use isDisabled for description (false)', () => {
        const result = pipe.transform('description', false, 'any');
        expect(result).toBe(false);
    });

    it('should return false if control does not exist', () => {
        const result = pipe.transform('unknown', null, null);
        expect(result).toBe(false);
    });

    it('should return false if field is undefined', () => {
        const result = pipe.transform(undefined, null, null);
        expect(result).toBe(false);
    });
});
