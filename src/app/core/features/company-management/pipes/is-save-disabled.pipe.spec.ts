import { FormControl, FormGroup, Validators } from '@angular/forms';
import { IsSaveDisabledPipe } from './is-save-disabled.pipe';

describe('IsSaveDisabledPipe', () => {
    let pipe: IsSaveDisabledPipe;

    beforeEach(() => {
        pipe = new IsSaveDisabledPipe();
    });

    it('should return false when all mandatory non-required fields are valid', () => {
        const form = new FormGroup({
            name: new FormControl('test')
        });
        const result = pipe.transform(form, ['name']);
        expect(result).toBe(false);
    });

    it('should return true when required field is empty string', () => {
        const form = new FormGroup({
            name: new FormControl('', Validators.required)
        });
        const result = pipe.transform(form, ['name']);
        expect(result).toBe(true);
    });

    it('should return false when required field has value', () => {
        const form = new FormGroup({
            name: new FormControl('hello', Validators.required)
        });
        const result = pipe.transform(form, ['name']);
        expect(result).toBe(false);
    });

    it('should return false when required field is a boolean false', () => {
        const form = new FormGroup({
            active: new FormControl(false, Validators.requiredTrue)
        });
        const result = pipe.transform(form, ['active']);
        expect(result).toBe(true);
    });

    it('should return true when field is invalid but not required', () => {
        const form = new FormGroup({
            email: new FormControl('invalid', c =>
                c.value === 'invalid' ? { invalidEmail: true } : null
            )
        });
        const result = pipe.transform(form, ['email']);
        expect(result).toBe(true);
    });

    it('should return false if mandatory field is missing in form group', () => {
        const form = new FormGroup({});
        const result = pipe.transform(form, ['missingField']);
        expect(result).toBe(false);
    });

    it('should work with multiple mandatory fields - all valid', () => {
        const form = new FormGroup({
            first: new FormControl('abc', Validators.required),
            second: new FormControl('xyz')
        });
        const result = pipe.transform(form, ['first', 'second']);
        expect(result).toBe(false);
    });

    it('should work with multiple mandatory fields - one invalid', () => {
        const form = new FormGroup({
            first: new FormControl('', Validators.required),
            second: new FormControl('xyz')
        });
        const result = pipe.transform(form, ['first', 'second']);
        expect(result).toBe(true);
    });
});
