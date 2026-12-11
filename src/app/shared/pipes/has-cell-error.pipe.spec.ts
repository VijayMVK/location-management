import { HasCellErrorPipe } from './has-cell-error.pipe';
import { UntypedFormGroup } from '@angular/forms';

describe('HasCellErrorPipe', () => {
    let pipe: HasCellErrorPipe;
    beforeEach(() => {
        pipe = new HasCellErrorPipe();
    });

    it('should return true if error exists for the field', () => {
        const field = { field: 'name' };
        const errors = [
            { fieldName: 'name', message: 'Required' },
            { fieldName: 'email', message: 'Invalid email' }
        ];
        const form = {} as UntypedFormGroup;
        expect(pipe.transform(field, errors, form)).toBe(true);
    });

    it('should return false if error does not exist for the field', () => {
        const field = { field: 'phone' };
        const errors = [
            { fieldName: 'name', message: 'Required' },
            { fieldName: 'email', message: 'Invalid email' }
        ];
        const form = {} as UntypedFormGroup;
        expect(pipe.transform(field, errors, form)).toBe(false);
    });

    it('should return false if errors is null', () => {
        const field = { field: 'name' };
        const errors = null;
        const form = {} as UntypedFormGroup;
        expect(pipe.transform(field, errors, form)).toBe(false);
    });

    it('should return false if errors is not an array', () => {
        const field = { field: 'name' };
        const errors: any = { fieldName: 'name' };
        const form = {} as UntypedFormGroup;
        expect(pipe.transform(field, errors, form)).toBe(false);
    });
});
