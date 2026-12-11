import { EditPeriodValidatorService } from 'app/core/features/location-size/services/edit-period-validator.service';
import { GetEditTooltipPipe } from './get-edit-tooltip.pipe';
import { TestBed } from '@angular/core/testing';

describe('GetEditTooltipPipe', () => {
    let pipe: GetEditTooltipPipe;
    let mockService: jest.Mocked<EditPeriodValidatorService>;

    beforeEach(() => {
        mockService = {
            getEditTooltip: jest.fn()
        } as unknown as jest.Mocked<EditPeriodValidatorService>;

        TestBed.configureTestingModule({
            providers: [GetEditTooltipPipe, {provide: EditPeriodValidatorService, useValue: mockService}]
        }).compileComponents();

        pipe = TestBed.inject(GetEditTooltipPipe);
    });

    it('should create the pipe', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return past tooltip from service', () => {
        const date = new Date(2025, 7, 1);
        mockService.getEditTooltip.mockReturnValue('Editing in the past is not allowed');

        const result = pipe.transform(date);

        expect(result).toBe('Editing in the past is not allowed');
        expect(mockService.getEditTooltip).toHaveBeenCalledWith(date);
        expect(mockService.getEditTooltip).toHaveBeenCalledTimes(1);
    });

    it('should return future tooltip from service', () => {
        const date = new Date(2026, 9, 1);
        mockService.getEditTooltip.mockReturnValue('Editing more than a year in advance is not allowed.');

        const result = pipe.transform(date);

        expect(result).toBe('Editing more than a year in advance is not allowed.');
        expect(mockService.getEditTooltip).toHaveBeenCalledWith(date);
        expect(mockService.getEditTooltip).toHaveBeenCalledTimes(1);
    });

    it('should return default tooltip from service', () => {
        const date = new Date(2025, 8, 1);
        mockService.getEditTooltip.mockReturnValue('Edit Location Size');

        const result = pipe.transform(date);

        expect(result).toBe('Edit Location Size');
        expect(mockService.getEditTooltip).toHaveBeenCalledWith(date);
        expect(mockService.getEditTooltip).toHaveBeenCalledTimes(1);
    });
});
