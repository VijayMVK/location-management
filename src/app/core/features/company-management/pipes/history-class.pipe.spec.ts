import { HistoryClassPipe } from './history-class.pipe';
import { CompanyManagementHistoryDialogService } from 'app/core/features/company-management/services/company-management-history-dialog.service';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { TestBed } from '@angular/core/testing';

describe('HistoryClassPipe', () => {
    let pipe: HistoryClassPipe;
    let mockService: jest.Mocked<CompanyManagementHistoryDialogService>;

    beforeEach(() => {
        mockService = {
            fieldSupportsHistory: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [HistoryClassPipe, {provide: CompanyManagementHistoryDialogService, useValue: mockService}]
        }).compileComponents();

        pipe = TestBed.inject(HistoryClassPipe);
    });

    const mockField = (overrides: Partial<CompanyAddEditFormField> = {}): CompanyAddEditFormField => ({
        field: 'test',
        label: 'Test Field',
        ...overrides
    });

    it('should return "history-tooltip" when field supports history', () => {
        const field = mockField();
        mockService.fieldSupportsHistory.mockReturnValue(true);

        const result = pipe.transform(field);
        expect(result).toBe('history-tooltip');
        expect(mockService.fieldSupportsHistory).toHaveBeenCalledWith(field);
    });

    it('should return "invisible" when field does not support history', () => {
        const field = mockField();
        mockService.fieldSupportsHistory.mockReturnValue(false);

        const result = pipe.transform(field);
        expect(result).toBe('invisible');
        expect(mockService.fieldSupportsHistory).toHaveBeenCalledWith(field);
    });
});
