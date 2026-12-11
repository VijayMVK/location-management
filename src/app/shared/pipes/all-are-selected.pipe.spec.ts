import { AllAreSelectedPipe } from './all-are-selected.pipe';
import { MatCheckboxChange } from '@angular/material/checkbox';

describe('AllAreSelectedPipe', () => {
    let pipe: AllAreSelectedPipe;

    beforeEach(() => {
        pipe = new AllAreSelectedPipe();
    });

    it('should create', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return false if filters is null', () => {
        const event = { checked: true } as MatCheckboxChange;
        expect(pipe.transform(null as any, event)).toBe(false);
    });

    it('should return false if filters is not an array', () => {
        const event = { checked: true } as MatCheckboxChange;
        expect(pipe.transform({} as any, event)).toBe(false);
    });

    it('should return false if event is null', () => {
        const filters = [{ header: 'A', field: 'a', isVisible: true }];
        expect(pipe.transform(filters, null as any)).toBe(false);
    });

    it('should return true when all filters are visible', () => {
        const filters = [
            { header: 'A', field: 'a', isVisible: true },
            { header: 'B', field: 'b', isVisible: true }
        ];
        const event = { checked: true } as MatCheckboxChange;
        expect(pipe.transform(filters, event)).toBe(true);
    });

    it('should return false when some filters are not visible', () => {
        const filters = [
            { header: 'A', field: 'a', isVisible: true },
            { header: 'B', field: 'b', isVisible: false }
        ];
        const event = { checked: true } as MatCheckboxChange;
        expect(pipe.transform(filters, event)).toBe(false);
    });

    it('should return true when filters array is empty', () => {
        const filters: any[] = [];
        const event = { checked: true } as MatCheckboxChange;
        expect(pipe.transform(filters, event)).toBe(true);
    });
});
