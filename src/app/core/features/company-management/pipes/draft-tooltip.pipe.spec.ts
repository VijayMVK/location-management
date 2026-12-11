import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { DraftTooltipPipe } from './draft-tooltip.pipe';
import { FormGroup, FormControl, Validators } from '@angular/forms';

describe('DraftTooltipPipe', () => {
    let pipe: DraftTooltipPipe;

    beforeEach(() => {
        pipe = new DraftTooltipPipe();
    });

    const fields: CompanyAddEditFormField[] = [
        { field: 'name', label: 'Name' },
        { field: 'email', label: 'Email' },
        { field: 'address', label: 'Address' }
    ];

    it('should return tooltip when there are invalid mandatory fields', () => {
        const form = new FormGroup({
            name: new FormControl('', Validators.required),
            email: new FormControl('test@example.com'),
            address: new FormControl('')
        });

        const mandatoryFields = ['name', 'address'];

        const result = pipe.transform(form, mandatoryFields, fields);

        expect(result).toBe('Please make sure the following fields are filled in: Name');
    });

    it('should return null when all mandatory fields are valid', () => {
        const form = new FormGroup({
            name: new FormControl('Company Name', Validators.required),
            email: new FormControl('test@example.com'),
            address: new FormControl('123 Main St')
        });

        const mandatoryFields = ['name', 'address'];

        const result = pipe.transform(form, mandatoryFields, fields);

        expect(result).toBeNull();
    });

    it('should skip labels that are not found in fields list', () => {
        const form = new FormGroup({
            name: new FormControl('', Validators.required),
            unknown: new FormControl('', Validators.required)
        });

        const mandatoryFields = ['name', 'unknown'];

        const result = pipe.transform(form, mandatoryFields, fields);
        expect(result).toBe('Please make sure the following fields are filled in: Name');
    });

    it('should handle empty mandatoryFields gracefully', () => {
        const form = new FormGroup({
            name: new FormControl('')
        });

        const result = pipe.transform(form, [], fields);
        expect(result).toBeNull();
    });

    it('should handle missing form control entries', () => {
        const form = new FormGroup({
            name: new FormControl('Valid Name')
        });

        const mandatoryFields = ['name', 'email'];

        const result = pipe.transform(form, mandatoryFields, fields);
        expect(result).toBeNull();
    });
});
