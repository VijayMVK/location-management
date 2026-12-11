import { PaxEstimatePipe } from './pax-estimate.pipe';
import { PaxGridService } from 'app/core/features/pax/services/pax-grid.service';
import { TestBed } from '@angular/core/testing';

describe('PaxEstimatePipe', () => {
    let pipe: PaxEstimatePipe;
    let paxGridService: jest.Mocked<PaxGridService>;

    beforeEach(() => {
        paxGridService = {
            getColumnHeader: jest.fn(),
        } as unknown as jest.Mocked<PaxGridService>;

        TestBed.configureTestingModule({
            providers: [PaxEstimatePipe, {provide: PaxGridService, useValue: paxGridService}]
        }).compileComponents();

        pipe = TestBed.inject(PaxEstimatePipe);
    });

    it('should return true if the period is estimated', () => {
        const rowData = {
            periods: [
                {
                    header: 'header1',
                    isEstimated: true,
                },
            ],
        };
        const col = { header: 'header1' } as any;
        const granularity = {} as any;

        paxGridService.getColumnHeader.mockReturnValue('header1');

        const result = pipe.transform(rowData, col, granularity);

        expect(result).toBe(true);
    });

    it('should return false if the period is not estimated', () => {
        const rowData = {
            periods: [
                {
                    header: 'header1',
                    isEstimated: false,
                },
            ],
        };
        const col = { header: 'header1' } as any;
        const granularity = {} as any;

        paxGridService.getColumnHeader.mockReturnValue('header1');

        const result = pipe.transform(rowData, col, granularity);

        expect(result).toBe(false);
    });

    it('should return false if the period is not found', () => {
        const rowData = {
            periods: [
                {
                    header: 'header1',
                    isEstimated: false,
                },
            ],
        };
        const col = { header: 'header2' } as any;
        const granularity = {} as any;

        paxGridService.getColumnHeader.mockReturnValue('header2');

        const result = pipe.transform(rowData, col, granularity);

        expect(result).toBe(false);
    });

    it('should return undefined if rowData or periods are undefined', () => {
        const result = pipe.transform(undefined, { header: 'header1' } as any, {} as any);
        expect(result).toBeUndefined();
    });
});
