import { RowSelectedPipe } from './row-selected.pipe';
import { TestBed } from '@angular/core/testing';

describe('RowSelectedPipe', () => {
    let pipe: RowSelectedPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [RowSelectedPipe]
        }).compileComponents();

        pipe = TestBed.inject(RowSelectedPipe);
    });

    it('should return true if id is in the selectedIds list', () => {
        const result = pipe.transform([1, 2, 3], 2);
        expect(result).toBe(true);
    });

    it('should return false if id is not in the selectedIds list', () => {
        const result = pipe.transform([1, 2, 3], 4);
        expect(result).toBe(false);
    });

    it('should return false for an empty selectedIds list', () => {
        const result = pipe.transform([], 1);
        expect(result).toBe(false);
    });

    it('should return undefined if selectedIds is undefined', () => {
        const result = pipe.transform(undefined, 1);
        expect(result).toBe(undefined);
    });

    it('should return false if id is undefined', () => {
        const result = pipe.transform([1, 2, 3], undefined);
        expect(result).toBe(false);
    });
});
