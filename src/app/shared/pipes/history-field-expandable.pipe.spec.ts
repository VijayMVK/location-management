import { HistoryFieldExpandablePipe } from './history-field-expandable.pipe';

describe('HistoryFieldExpandablePipe', () => {
    const pipe = new HistoryFieldExpandablePipe();

    it('should return true for expandable fields', () => {
        expect(pipe.transform('categories')).toBe(true);
    });

    it('should return false for non-expandable fields', () => {
        expect(pipe.transform('globalName')).toBe(false);
    });
});
