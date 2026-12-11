import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const LOYALTY_URL_PATTERN = /^(https?:\/\/|www\.)/i;

export function loyaltyUrlValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = typeof control.value === 'string' ? control.value.trim() : control.value;

        if (!value) {
            return null;
        }

        return LOYALTY_URL_PATTERN.test(value) ? null : { invalidLoyaltyUrl: true };
    };
}
