import { FormControl } from '@angular/forms';
import { loyaltyUrlValidator } from './loyalty-url.validator';

describe('loyaltyUrlValidator', () => {
    const validator = loyaltyUrlValidator();

    it('should return null for empty values', () => {
        expect(validator(new FormControl(''))).toBeNull();
        expect(validator(new FormControl(null))).toBeNull();
        expect(validator(new FormControl(undefined))).toBeNull();
        expect(validator(new FormControl('   '))).toBeNull();
    });

    it('should return null for valid http URLs', () => {
        expect(validator(new FormControl('http://maps.google.com'))).toBeNull();
    });

    it('should return null for valid https URLs', () => {
        expect(validator(new FormControl('https://maps.google.com'))).toBeNull();
    });

    it('should return null for valid www URLs', () => {
        expect(validator(new FormControl('www.maps.google.com'))).toBeNull();
    });

    it('should return invalidLoyaltyUrl for URLs without allowed prefixes', () => {
        expect(validator(new FormControl('maps.google.com'))).toEqual({ invalidLoyaltyUrl: true });
        expect(validator(new FormControl('ftp://maps.google.com'))).toEqual({ invalidLoyaltyUrl: true });
    });
});
