import { PaxOverviewParamsService } from './pax-overview-params.service';
import { PaxGridService } from './pax-grid.service';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { TestBed } from '@angular/core/testing';

describe('PaxGridService', () => {
    let service: PaxGridService;
    let paxOverviewParamsService: jest.Mocked<PaxOverviewParamsService>;

    beforeEach(() => {
        paxOverviewParamsService = {
            getIsMonthlyParam: jest.fn(),
        } as any;

        TestBed.configureTestingModule({
            providers: [PaxGridService, {provide: PaxOverviewParamsService, useValue: paxOverviewParamsService}]
        }).compileComponents();

        service = TestBed.inject(PaxGridService);
    });

    it('should calculate the frozen width of columns', () => {
        const gridFrozenColumns: IPaxByTerminalGridColumn[] = [
            { columnSize: 100 },
            { columnSize: 150 },
            { columnSize: 200 },
        ];

        const result = service.getGridFrozenWidth(gridFrozenColumns);
        expect(result).toBe(450);
    });

    it('should return scrollable columns', () => {
        const allScrollableColumns: IGridColumn[] = [
            { type: '', field: 'Column 1' },
            { type: '', field: 'Column 2' },
            { type: '', field: 'Column 3' },
        ];

        const numberOfCols = 2;
        const result = service.getScrollableColumns(allScrollableColumns, numberOfCols);
        expect(result).toEqual([
            { type: '', field: 'Column 1' },
            { type: '', field: 'Column 2' },
        ]);
    });

    it('should check if there are scrollable columns', () => {
        const gridScrollableColumns: IGridColumn[] = [
            { type: '', field: 'Column 1' },
            { type: '', field: 'Column 2' },
        ];

        const result = service.hasScrollableColumns(gridScrollableColumns);
        expect(result).toBe(true);
    });

    it('should return column header for monthly data', () => {
        paxOverviewParamsService.getIsMonthlyParam.mockReturnValue(true);
        const period: IPaxPeriodColumn = { period: '202301' }; // YYYYMM format
        const granularity = {};

        const result = service.getColumnHeader(period, granularity);
        expect(result).toBe('Jan-2023');
    });

    it('should return column header for weekly data', () => {
        paxOverviewParamsService.getIsMonthlyParam.mockReturnValue(false);
        const period: IPaxPeriodColumn = { period: '202301' }; // YYYYWW format
        const granularity = {};

        const result = service.getColumnHeader(period, granularity);
        expect(result).toBe('Week 1/2023');
    });
});
