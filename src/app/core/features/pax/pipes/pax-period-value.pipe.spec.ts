import { PaxPeriodValuePipe } from './pax-period-value.pipe';
import { PaxGridService } from 'app/core/features/pax/services/pax-grid.service';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';
import { TestBed } from '@angular/core/testing';

describe('PaxPeriodValuePipe', () => {
    let pipe: PaxPeriodValuePipe;
    let paxGridService: PaxGridService;

    beforeEach(() => {
        paxGridService = { getColumnHeader: jest.fn() } as any; // Mock PaxGridService

        TestBed.configureTestingModule({
            providers: [PaxPeriodValuePipe, {provide: PaxGridService, useValue: paxGridService}]
        }).compileComponents();

        pipe = TestBed.inject(PaxPeriodValuePipe);
    });

    it('should return 0 if rowData or periods is undefined', () => {
        const result = pipe.transform(undefined, {} as any, {} as any);
        expect(result).toBe(0);

        const result2 = pipe.transform({ periods: undefined }, {} as any, {} as any);
        expect(result2).toBe(0);
    });

    it('should return the value from the current period', () => {
        const mockRowData = {
            periods: [
                { value: 100, header: 'columnHeader1' },
                { value: 200, header: 'columnHeader2' }
            ]
        };
        const mockColumn: IPaxByTerminalGridColumn = { header: 'columnHeader2' } as any;
        const mockGranularity: IPaxData = {} as any;

        paxGridService.getColumnHeader = jest.fn().mockReturnValue('columnHeader2'); // Mock the return value of getColumnHeader

        const result = pipe.transform(mockRowData, mockColumn, mockGranularity);
        expect(result).toBe(100); // Should return the value of the matching column

        const result2 = pipe.transform(mockRowData, { header: 'nonExistingHeader' } as any, mockGranularity);
        expect(result2).toBe(0); // Should return 0 for non-existing column header
    });

    it('should return 0 if currentPeriod value is undefined', () => {
        const mockRowData = {
            periods: [
                { value: undefined, header: 'columnHeader1' },
            ]
        };
        const mockColumn: IPaxByTerminalGridColumn = { header: 'columnHeader1' } as any;
        const mockGranularity: IPaxData = {} as any;

        paxGridService.getColumnHeader = jest.fn().mockReturnValue('columnHeader1');

        const result = pipe.transform(mockRowData, mockColumn, mockGranularity);
        expect(result).toBe(0); // Should return 0 for undefined value
    });
});
