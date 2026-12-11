import { INACTIVE_SHOPS_LOCATION_TYPES, INACTIVE_SHOPS_SHOP_TYPES } from './location-management-messages.constants';

describe('INACTIVE_SHOPS_SHOP_TYPES constant', () => {
    it('should format inactive shop types correctly', () => {
        expect(INACTIVE_SHOPS_SHOP_TYPES).toBe('SHOP TYPE:   Warehouse/Not Applicable/Staff/Non physical shop/Admin / No Concept;');
    });
});

describe('INACTIVE_SHOPS_LOCATION_TYPES constant', () => {
    it('should use renamed Admin Location Type label', () => {
        expect(INACTIVE_SHOPS_LOCATION_TYPES).toBe('LOCATION TYPE: Warehouse/Non Trading Area/Admin;');
    });
});
