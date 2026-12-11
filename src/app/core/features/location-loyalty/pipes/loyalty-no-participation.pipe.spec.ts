import { LOYALTY_PARTICIPATION } from 'app/core/features/location-loyalty/constants/loyalty-participation.constants';
import { LoyaltyNoParticipationPipe } from './loyalty-no-participation.pipe';

describe('LoyaltyNoParticipationPipe', () => {
    let pipe: LoyaltyNoParticipationPipe;

    beforeEach(() => {
        pipe = new LoyaltyNoParticipationPipe();
    });

    it('should be created', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return true when loyaltyParticipation is NO_PARTICIPATION', () => {
        const result = pipe.transform(LOYALTY_PARTICIPATION.NO_PARTICIPATION);
        expect(result).toBe(true);
    });

    it('should return false when loyaltyParticipation is different', () => {
        const result = pipe.transform('FULL_PARTICIPATION');
        expect(result).toBe(false);
    });

    it('should return true when loyaltyParticipation is null', () => {
        const result = pipe.transform(null);
        expect(result).toBe(true);
    });

    it('should return true when loyaltyParticipation is undefined', () => {
        const result = pipe.transform(undefined);
        expect(result).toBe(true);
    });
});
