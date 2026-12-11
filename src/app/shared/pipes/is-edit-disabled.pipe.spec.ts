import { EditPeriodValidatorService } from 'app/core/features/location-size/services/edit-period-validator.service';
import { IsEditDisabledPipe } from './is-edit-disabled.pipe';
import { TestBed } from '@angular/core/testing';

describe('IsEditDisabledPipe', () => {
    let pipe: IsEditDisabledPipe;
    let mockService: jest.Mocked<EditPeriodValidatorService>;

    beforeEach(() => {
        mockService = {
            isEditDisabled: jest.fn()
        } as unknown as jest.Mocked<EditPeriodValidatorService>;

        TestBed.configureTestingModule({
            providers: [IsEditDisabledPipe, {provide: EditPeriodValidatorService, useValue: mockService}]
        }).compileComponents();

        pipe = TestBed.inject(IsEditDisabledPipe);
    });

    it('should create the pipe', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return true when service returns true', () => {
        const date = new Date(2025, 8, 1);
        mockService.isEditDisabled.mockReturnValue(true);

        const result = pipe.transform(date);

        expect(result).toBe(true);
        expect(mockService.isEditDisabled).toHaveBeenCalledWith(date);
        expect(mockService.isEditDisabled).toHaveBeenCalledTimes(1);
    });

    it('should return false when service returns false', () => {
        const date = new Date(2025, 9, 1);
        mockService.isEditDisabled.mockReturnValue(false);

        const result = pipe.transform(date);

        expect(result).toBe(false);
        expect(mockService.isEditDisabled).toHaveBeenCalledWith(date);
        expect(mockService.isEditDisabled).toHaveBeenCalledTimes(1);
    });
});
