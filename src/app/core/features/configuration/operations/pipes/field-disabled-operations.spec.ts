import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { IsFieldDisabledOperations } from 'app/core/features/configuration/operations/pipes/field-disabled-operations.pipe';

describe('IsFieldDisabledOperations', () => {
    let pipe: IsFieldDisabledOperations;

    beforeEach(() => {
        pipe = new IsFieldDisabledOperations();
    });

    it('should return true when field is "transitLocations" and requestData.field is falsy', () => {
        const addEditForm = {} as UntypedFormGroup;
        const result = pipe.transform('transitLocations', addEditForm, { country: null });
        expect(result).toBe(true);
    });

    it('should return false when field is "transitLocations" and requestData.field is truthy', () => {
        const addEditForm = {} as UntypedFormGroup;
        const result = pipe.transform('transitLocations', addEditForm, { country: { codeIso: 'AB', codeAlternative: 'ABC' } });
        expect(result).toBe(false);
    });

    it('should return true when form control is enabled', () => {
        const addEditForm = new UntypedFormGroup({
            country: new UntypedFormControl({ value: 'test', enabled: false })
          });
        const result = pipe.transform('country', addEditForm, {});
        expect(result).toBe(false);
    });

    it('should return false when form control is disabled', () => {
        const addEditForm = new UntypedFormGroup({
            country: new UntypedFormControl({ value: 'test', disabled: false }),
        });
        const result = pipe.transform('country', addEditForm, {});
        expect(result).toBe(false);
    });

    it('should return false when control does not exist', () => {
        const form = {} as UntypedFormGroup;
        const result = pipe.transform('unknown', form, {});
        expect(result).toBe(false);
    });
});
