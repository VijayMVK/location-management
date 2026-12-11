import { PaxRowDisplayPipe } from './pax-row-display.pipe';

describe('PaxRowDisplayPipe', () => {
    let pipe: PaxRowDisplayPipe;

    beforeEach(() => {
        pipe = new PaxRowDisplayPipe();
    });

    it('should return true if hideZeros is false', () => {
        const rowNode = { level: 2, node: {} };
        const result = pipe.transform(rowNode, false);
        expect(result).toBe(true); // If hideZeros is false, it should always return true
    });

    it('should return true if rowNode level is <= 1', () => {
        const rowNode = { level: 1, node: {} };
        const result = pipe.transform(rowNode, true);
        expect(result).toBe(true); // If level is <= 1, it should always return true
    });

    it('should return true if there is any period with a non-zero value', () => {
        const mockRowNode = {
            level: 2,
            node: {
                data: {
                    periods: [
                        { value: 0 },
                        { value: 5 },
                    ]
                }
            }
        };
        const result = pipe.transform(mockRowNode, true);
        expect(result).toBe(true); // There is a period with a non-zero value, so it should return true
    });

    it('should return false if hideZeros is true and no periods have non-zero values', () => {
        const mockRowNode = {
            level: 2,
            node: {
                data: {
                    periods: [
                        { value: 0 },
                        { value: 0 },
                    ]
                }
            }
        };
        const result = pipe.transform(mockRowNode, true);
        expect(result).toBe(false); // No periods with non-zero value, should return false
    });

    it('should return false if hideZeros is true and there are no periods', () => {
        const mockRowNode = {
            level: 2,
            node: {
                data: {
                    periods: []
                }
            }
        };
        const result = pipe.transform(mockRowNode, true);
        expect(result).toBe(false); // No periods, should return false when hideZeros is true
    });
});
