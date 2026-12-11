import { TestBed } from '@angular/core/testing';
import { ShouldDisplayWorkingHoursFieldPipe } from './should-display-working-hours-field.pipe';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';

describe('ShouldDisplayWorkingHoursFieldPipe', () => {
    let pipe: ShouldDisplayWorkingHoursFieldPipe;
    let applicabilityService: jest.Mocked<LocationManagementApplicabilityService>;

    beforeEach(() => {
        applicabilityService = {
            isFieldApplicable: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                ShouldDisplayWorkingHoursFieldPipe,
                { provide: LocationManagementApplicabilityService, useValue: applicabilityService }
            ]
        }).compileComponents();

        pipe = TestBed.inject(ShouldDisplayWorkingHoursFieldPipe);
    });

    it('should return true when field is applicable', () => {
        applicabilityService.isFieldApplicable.mockReturnValue(true);
        const field = { field: 'monday' } as any;
        const locationDetails = {} as any;

        expect(pipe.transform(field, locationDetails)).toBe(true);
    });

    it('should return true when field has a value on location details', () => {
        applicabilityService.isFieldApplicable.mockReturnValue(false);
        const field = { field: 'monday' } as any;
        const locationDetails = { monday: '09:00' } as any;

        expect(pipe.transform(field, locationDetails)).toBe(true);
    });

    it('should return false when field is not applicable and has no value', () => {
        applicabilityService.isFieldApplicable.mockReturnValue(false);
        const field = { field: 'monday' } as any;
        const locationDetails = { monday: null } as any;

        expect(pipe.transform(field, locationDetails)).toBe(false);
    });
});
