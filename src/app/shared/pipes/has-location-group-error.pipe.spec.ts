import { TestBed } from '@angular/core/testing';
import { HasLocationGroupErrorPipe } from './has-location-group-error.pipe';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';

describe('HasLocationGroupErrorPipe', () => {
    let pipe: HasLocationGroupErrorPipe;
    let locationFormService: jest.Mocked<LocationFormService>;

    beforeEach(() => {
        locationFormService = {
            hasErrorOnGroup: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                HasLocationGroupErrorPipe,
                { provide: LocationFormService, useValue: locationFormService }
            ]
        }).compileComponents();

        pipe = TestBed.inject(HasLocationGroupErrorPipe);
    });

    it('should delegate to locationFormService.hasErrorOnGroup', () => {
        const section = { name: 'General', fields: [] } as any;
        const formErrors = [{ fieldName: 'name' }] as any;
        locationFormService.hasErrorOnGroup.mockReturnValue(true);

        const result = pipe.transform(section, formErrors);

        expect(result).toBe(true);
        expect(locationFormService.hasErrorOnGroup).toHaveBeenCalledWith(section, formErrors);
    });

    it('should return false when service returns false', () => {
        locationFormService.hasErrorOnGroup.mockReturnValue(false);

        const result = pipe.transform({ name: 'General' } as any, []);

        expect(result).toBe(false);
    });
});
