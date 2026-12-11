import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { LocationFieldErrorPipe } from './location-field-error.pipe';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';

describe('LocationFieldErrorPipe', () => {
    let pipe: LocationFieldErrorPipe;
    let locationFormService: jest.Mocked<LocationFormService>;

    beforeEach(() => {
        locationFormService = {
            getFieldError: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationFieldErrorPipe,
                { provide: LocationFormService, useValue: locationFormService }
            ]
        }).compileComponents();

        pipe = TestBed.inject(LocationFieldErrorPipe);
    });

    it('should delegate to locationFormService.getFieldError', () => {
        const field = { field: 'name' } as any;
        const errors = [{ fieldName: 'name' }];
        const form = new FormGroup({});
        locationFormService.getFieldError.mockReturnValue('Required');

        const result = pipe.transform(field, errors, true, form, 0);

        expect(result).toBe('Required');
        expect(locationFormService.getFieldError).toHaveBeenCalledWith(field, errors, true, form, 0);
    });

    it('should return null when service returns null', () => {
        locationFormService.getFieldError.mockReturnValue(null);

        const result = pipe.transform({ field: 'x' } as any, [], false, new FormGroup({}));

        expect(result).toBeNull();
    });
});
