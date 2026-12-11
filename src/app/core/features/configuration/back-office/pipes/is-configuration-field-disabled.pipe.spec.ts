import { FormControl, FormGroup } from '@angular/forms';
import { IsConfigurationFieldDisabledPipe } from './is-configuration-field-disabled.pipe';
import { BackOfficeFormField } from 'app/shared/models/form-field.model';

describe('IsConfigurationFieldDisabledPipe', () => {
    let pipe: IsConfigurationFieldDisabledPipe;

    beforeEach(() => {
        pipe = new IsConfigurationFieldDisabledPipe();
    });

    it('should return false if form is null', () => {
        const result = pipe.transform({ field: 'company' }, null as any, null, 0);
        expect(result).toBe(false);
    });

    it('should return false if field is null', () => {
        const result = pipe.transform(null as any, new FormGroup({}), null, 0);
        expect(result).toBe(false);
    });

    it('should return false if field.field is missing', () => {
        const result = pipe.transform({}, new FormGroup({}), null, 0);
        expect(result).toBe(false);
    });

    it('should handle field with parentField and return true if nested control is disabled', () => {
        const form = new FormGroup({
            parent: new FormGroup({
                child: new FormControl({ value: '', disabled: true })
            })
        });

        const field: BackOfficeFormField = {
            field: 'child',
            parentField: 'parent'
        };

        const result = pipe.transform(field, form, null, 0);
        expect(result).toBe(true);
    });

    it('should handle field with parentField and return false if nested control is enabled', () => {
        const form = new FormGroup({
            parent: new FormGroup({
                child: new FormControl({ value: '', disabled: false })
            })
        });

        const field: BackOfficeFormField = {
            field: 'child',
            parentField: 'parent'
        };

        const result = pipe.transform(field, form, null, 0);
        expect(result).toBe(false);
    });

    it('should disable company/branch if country has no value', () => {
        const form = new FormGroup({
            country: new FormControl(''),
            company: new FormControl({ value: '', disabled: false }),
            branch: new FormControl({ value: '', disabled: false })
        });

        const companyField: BackOfficeFormField = { field: 'company' };
        const branchField: BackOfficeFormField = { field: 'branch' };

        expect(pipe.transform(companyField, form, null, 0)).toBe(true);
        expect(pipe.transform(branchField, form, null, 0)).toBe(true);
    });

    it('should not disable company/branch if country has value', () => {
        const form = new FormGroup({
            country: new FormControl('US'),
            company: new FormControl({ value: '', disabled: false }),
            branch: new FormControl({ value: '', disabled: false })
        });

        const companyField: BackOfficeFormField = { field: 'company' };
        const branchField: BackOfficeFormField = { field: 'branch' };

        expect(pipe.transform(companyField, form, 'country', 0)).toBe(false);
        expect(pipe.transform(branchField, form, 'country', 0)).toBe(false);
    });

    it('should return true if field is disabled without parentField', () => {
        const form = new FormGroup({
            someField: new FormControl({ value: '', disabled: true })
        });

        const field: BackOfficeFormField = { field: 'someField' };
        const result = pipe.transform(field, form, null, 0);
        expect(result).toBe(true);
    });

    it('should return false if field is enabled and no special logic applies', () => {
        const form = new FormGroup({
            someField: new FormControl({ value: '', disabled: false })
        });

        const field: BackOfficeFormField = { field: 'someField' };
        const result = pipe.transform(field, form, null, 0);
        expect(result).toBe(false);
    });
});
