import { KpiSelectedPipe } from './kpi-selected.pipe';

describe('KpiSelectedPipe', () => {
    const pipe = new KpiSelectedPipe();

    it('should return true when selected KPI matches', () => {
        expect(pipe.transform('draft', 'draft')).toBe(true);
    });

    it('should return false when selected KPI does not match', () => {
        expect(pipe.transform('draft', 'submitted')).toBe(false);
    });

    it('should compare array KPI values by reference', () => {
        const kpi = ['draft', 'pending'];
        expect(pipe.transform(kpi, kpi)).toBe(true);
        expect(pipe.transform(kpi, ['draft', 'pending'])).toBe(false);
    });
});
