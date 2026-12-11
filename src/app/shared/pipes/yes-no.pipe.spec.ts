import { YesNoPipe } from './yes-no.pipe';
import { TestBed } from '@angular/core/testing';

describe('YesNoPipe', () => {
    let pipe: YesNoPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [YesNoPipe]
        }).compileComponents();

        pipe = TestBed.inject(YesNoPipe);
    });

    it('should return "Yes" when value is true', () => {
        expect(pipe.transform(true)).toBe('Yes');
    });

    it('should return "No" when value is false', () => {
        expect(pipe.transform(false)).toBe('No');
    });

    it('should return "Airport Operating hours" when value is "Airport Operating hours"', () => {
        expect(pipe.transform('Airport Operating hours')).toBe('Airport Operating hours');
    });

    it('should return the original value for non-boolean input (null)', () => {
        expect(pipe.transform(null)).toBe(null);
    });

    it('should return emptyLabel when value is null and emptyLabel is provided', () => {
        expect(pipe.transform(null, 'No selection')).toBe('No selection');
    });

    it('should return emptyLabel when value is undefined and emptyLabel is provided', () => {
        expect(pipe.transform(undefined, 'No selection')).toBe('No selection');
    });

    it('should return the original value for non-boolean input (string)', () => {
        expect(pipe.transform('maybe')).toBe('maybe');
    });

    it('should return the original value for non-boolean input (number)', () => {
        expect(pipe.transform(123)).toBe(123);
    });
});
