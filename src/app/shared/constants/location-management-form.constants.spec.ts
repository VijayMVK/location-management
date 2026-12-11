import { GENERAL_SHOP_TYPES, LOCATION_TYPES } from './location-management-form.constants';
import { ADMIN_NO_CONCEPT, KITCHEN_SHOP_TYPE } from './shop-types.constants';

describe('location-management-form.constants (BR-LM-08-26)', () => {
    it('should include Kitchen as a Location Type', () => {
        expect(LOCATION_TYPES.KITCHEN).toBe('Kitchen');
    });

    it('should rename Location Type Admin & No Concept to Admin', () => {
        expect(LOCATION_TYPES.ADMIN_NO_CONCEPT).toBe('Admin');
    });

    it('should include Kitchen as a Shop Type', () => {
        expect(GENERAL_SHOP_TYPES.KITCHEN).toBe(KITCHEN_SHOP_TYPE);
        expect(GENERAL_SHOP_TYPES.KITCHEN).toBe('Kitchen');
    });

    it('should leave Shop Type Admin / No Concept unchanged', () => {
        expect(ADMIN_NO_CONCEPT).toBe('Admin / No Concept');
    });
});
