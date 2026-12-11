import { LocationActionNamePipe } from './location-action-name.pipe';
import { LOCATION_ACTIONS } from 'app/shared/constants/location-management-general.constants';

describe('LocationActionNamePipe', () => {
    const pipe = new LocationActionNamePipe();

    it('should return "return" for RETURN action', () => {
        expect(pipe.transform(LOCATION_ACTIONS.RETURN)).toBe('return');
    });

    it('should return "rejection" for REJECT action', () => {
        expect(pipe.transform(LOCATION_ACTIONS.REJECT)).toBe('rejection');
    });

    it('should return empty string for unknown action', () => {
        expect(pipe.transform('UNKNOWN')).toBe('');
    });
});
