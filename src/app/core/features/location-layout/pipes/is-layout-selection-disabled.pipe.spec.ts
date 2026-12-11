import { ILocationLayoutGeneralInfo } from 'app/core/features/location-layout/models/location-layout-general-info.model';
import { isLayoutSelectionDisabled, IsLayoutSelectionDisabledPipe } from 'app/core/features/location-layout/pipes/is-layout-selection-disabled.pipe';

describe('IsLayoutSelectionDisabledPipe', () => {
    let pipe: IsLayoutSelectionDisabledPipe;

    beforeEach(() => {
        pipe = new IsLayoutSelectionDisabledPipe();
    });

    it('should return true when location has no layout id', () => {
        const location: ILocationLayoutGeneralInfo = {};
        expect(pipe.transform(location)).toBe(true);
        expect(isLayoutSelectionDisabled(location)).toBe(true);
    });

    it('should return false when location has layout id', () => {
        const location: ILocationLayoutGeneralInfo = { locationLayoutId: 1 };
        expect(pipe.transform(location)).toBe(false);
        expect(isLayoutSelectionDisabled(location)).toBe(false);
    });
});
