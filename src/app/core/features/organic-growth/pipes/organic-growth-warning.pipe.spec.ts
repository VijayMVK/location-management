import { IOgDiscrepancy } from 'app/shared/models/organic-growth-general-info.model';
import { WarningPipe } from './organic-growth-warning.pipe';

describe('WarningPipe', () => {
    let pipe: WarningPipe;

    beforeEach(() => {
        pipe = new WarningPipe();
    });

    it('should transform discrepancies into a concatenated string with line breaks', () => {
        const discrepancies: IOgDiscrepancy[] = [
            {
                id: 1, ogId: 1, reason: {
                    message: 'Message 1',
                    id: 0
                }
            },
            {
                id: 1, ogId: 1, reason: {
                    message: 'Message 2',
                    id: 0
                }
            },
            {
                id: 1, ogId: 1, reason: {
                    message: 'Message 3',
                    id: 0
                }
            },
        ];
        const result = pipe.transform(discrepancies);
        expect(result).toBe('Message 1 \n\nMessage 2 \n\nMessage 3');
    });

    it('should return an empty string if an empty array is provided', () => {
        const result = pipe.transform([]);
        expect(result).toBe('');
    });

    it('should handle discrepancies with empty messages', () => {
        const discrepancies: IOgDiscrepancy[] = [
            {
                id: 1, ogId: 1, reason: {
                    message: '',
                    id: 1
                }
            },
            {
                id: 1, ogId: 1, reason: {
                    message: 'Message 2',
                    id: 1
                }
            },
            { id: 1, ogId: 1, reason: { id: 3, message: undefined as any } },
        ];
        const result = pipe.transform(discrepancies);
        expect(result).toBe('Message 2');
    });

    it(String.raw`should handle discrepancies with message containing \n (escaped new line)`, () => {
        const discrepancies: IOgDiscrepancy[] = [
            {
                id: 1, ogId: 1, reason: {
                    message: String.raw`Message 1\nMessage 2`,
                    id: 0
                }
            },
            {
                id: 1, ogId: 1, reason: {
                    message: 'Message 3',
                    id: 0
                }
            },
        ];
        const result = pipe.transform(discrepancies);
        expect(result).toBe('Message 1\nMessage 2 \n\nMessage 3');
    });

    it('should return an empty string if all messages are empty', () => {
        const discrepancies: IOgDiscrepancy[] = [
            {
                id: 1, ogId: 1, reason: {
                    message: '',
                    id: 0
                }
            },
            {
                id: 1, ogId: 1, reason: {
                    message: undefined as any,
                    id: 0
                }
            },
        ];
        const result = pipe.transform(discrepancies);
        expect(result).toBe('');
    });
});
