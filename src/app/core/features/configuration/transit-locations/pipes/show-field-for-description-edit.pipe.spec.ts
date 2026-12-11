import { ShowFieldForDescriptionEditPipe } from './show-field-for-description-edit.pipe';
import { FormControl, FormGroup } from '@angular/forms';
import { TransitLocationFormField } from 'app/shared/models/form-field.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';

describe('ShowFieldForDescriptionEditPipe', () => {
    let pipe: ShowFieldForDescriptionEditPipe;

    beforeEach(() => {
        pipe = new ShowFieldForDescriptionEditPipe();
    });

    it('should return true for non-name field regardless of requestData or form', () => {
        const field = new TransitLocationFormField('country');
        const requestData: ITransitLocation = { userUpdated: true };
        const result = pipe.transform(field, requestData);
        expect(result).toBe(true);
    });

    it('should return false when field is "name" and requestData.userUpdated is true', () => {
        const field = new TransitLocationFormField('name');
        const requestData: ITransitLocation = { userUpdated: true };
        const result = pipe.transform(field, requestData);
        expect(result).toBe(false);
    });

    it('should return false when field is "name" and description control is dirty', () => {
        const field = new TransitLocationFormField('name');
        const form = new FormGroup({
            description: new FormControl('')
        });
        form.controls['description'].markAsDirty();
        const requestData: ITransitLocation = { userUpdated: false };
        const result = pipe.transform(field, requestData, form);
        expect(result).toBe(false);
    });

    it('should return true when field is "name" and neither userUpdated nor description is dirty', () => {
        const field = new TransitLocationFormField('name');
        const form = new FormGroup({
            description: new FormControl('')
        });
        form.controls['description'].markAsPristine();
        const requestData: ITransitLocation = { userUpdated: false };
        const result = pipe.transform(field, requestData, form);
        expect(result).toBe(true);
    });

    it('should handle undefined requestData and form safely for non-name field', () => {
        const field = new TransitLocationFormField('country');
        const result = pipe.transform(field);
        expect(result).toBe(true);
    });
});

