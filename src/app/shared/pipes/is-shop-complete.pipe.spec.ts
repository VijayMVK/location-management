import { IsShopCompletePipe } from './is-shop-complete.pipe';
import { SHOP_COMPLETE_STATUS } from 'app/shared/constants/location-management-general.constants';

describe('IsShopCompletePipe', () => {
    const pipe = new IsShopCompletePipe();

    it('should return true for Complete status', () => {
        expect(pipe.transform(SHOP_COMPLETE_STATUS.COMPLETE)).toBe(true);
    });

    it('should return false for Incomplete status', () => {
        expect(pipe.transform('Incomplete')).toBe(false);
    });

    it('should return false for empty status', () => {
        expect(pipe.transform('')).toBe(false);
    });

    it('should return false for null status', () => {
        expect(pipe.transform(null)).toBe(false);
    });
});
