import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { IsLayoutArchivedPipe } from 'app/core/features/location-layout/pipes/is-layout-archived.pipe';

describe('IsLayoutArchivedPipe', () => {
    let pipe: IsLayoutArchivedPipe;

    beforeEach(() => {
        pipe = new IsLayoutArchivedPipe();
    });

    it('should return true when layout has end date', () => {
        const layout: ILayoutVersion = { endDate: new Date('2024-01-01') };
        expect(pipe.transform(layout)).toBe(true);
    });

    it('should return false when layout has no end date', () => {
        const layout: ILayoutVersion = {};
        expect(pipe.transform(layout)).toBe(false);
    });
});
