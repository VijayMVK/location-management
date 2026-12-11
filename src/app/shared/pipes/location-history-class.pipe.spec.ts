import { TestBed } from '@angular/core/testing';
import { LocationHistoryClassPipe } from './location-history-class.pipe';
import { LocationManagementHistoryDialogService } from 'app/core/features/location-management/services/location-management-history-dialog.service';

describe('LocationHistoryClassPipe', () => {
    let pipe: LocationHistoryClassPipe;
    let historyService: jest.Mocked<LocationManagementHistoryDialogService>;

    beforeEach(() => {
        historyService = {
            historyClass: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationHistoryClassPipe,
                { provide: LocationManagementHistoryDialogService, useValue: historyService }
            ]
        }).compileComponents();

        pipe = TestBed.inject(LocationHistoryClassPipe);
    });

    it('should delegate to history dialog service', () => {
        const field = { field: 'shopName' } as any;
        historyService.historyClass.mockReturnValue('history-tooltip');

        expect(pipe.transform(field)).toBe('history-tooltip');
        expect(historyService.historyClass).toHaveBeenCalledWith(field);
    });
});
