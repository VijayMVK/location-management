import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import {LocationStatusPipe} from './location-status.pipe';

describe('LocationStatusPipe', () => {
    let pipe: LocationStatusPipe;

    beforeEach(() => {
        pipe = new LocationStatusPipe();
    });

    it('should return null if no input is provided', () => {
        expect(pipe.transform(null)).toBeNull();
        expect(pipe.transform(undefined)).toBeNull();
        expect(pipe.transform('')).toBeNull();
    });

    it('should return "closed" for CLOSED status', () => {
        expect(pipe.transform(LOCATION_STATUS.CLOSED)).toBe('closed');
    });

    it('should return "open" for OPEN status', () => {
        expect(pipe.transform(LOCATION_STATUS.OPEN)).toBe('open');
    });

    it('should return "seasonal" for SEASONAL status', () => {
        expect(pipe.transform(LOCATION_STATUS.SEASONAL)).toBe('seasonal');
    });

    it('should return "planned" for PLANNED status', () => {
        expect(pipe.transform(LOCATION_STATUS.PLANNED)).toBe('planned');
    });

    it('should return "temporary-closed" for TEMPORARY_CLOSED status', () => {
        expect(pipe.transform(LOCATION_STATUS.TEMPORARY_CLOSED)).toBe('temporary-closed');
    });

    it('should return "event-shop" for EVENT_SHOP status', () => {
        expect(pipe.transform(LOCATION_STATUS.EVENT_SHOP)).toBe('event-shop');
    });

    it('should return "na" for NOT_APPLICABLE_DROPDOWN_OPTION status', () => {
        expect(pipe.transform(LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION)).toBe('na');
    });

    it('should return "na" for unknown status', () => {
        expect(pipe.transform('UNKNOWN')).toBe('na');
    });
});
