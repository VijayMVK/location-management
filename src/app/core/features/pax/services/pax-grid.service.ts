import { Injectable, inject } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { PaxOverviewParamsService } from './pax-overview-params.service';
import { MONTH_NAMES_SHORT } from 'app/shared/constants/calendar-data.constants';

@Injectable()
export class PaxGridService {
    private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);


    getGridFrozenWidth(gridFrozenColumns: IPaxByTerminalGridColumn[]): number {
        const frozenWidth = gridFrozenColumns.map(col => col.columnSize).reduce((a, b) => a + b, 0);
        return frozenWidth;
    }

    getScrollableColumns(allScrollableColumns: IGridColumn[], numberOfCols: number): IGridColumn[] {
        const firstColumns = allScrollableColumns.filter((col, index) => index < numberOfCols);
        return [...firstColumns];
    }

    hasScrollableColumns(gridScrollableColumns: IGridColumn[]): boolean {
        return !!gridScrollableColumns && !!gridScrollableColumns.length;
    }

    getColumnHeader(period: IPaxPeriodColumn, granularity): string {
        const isMonthly = this.paxOverviewParamsService.getIsMonthlyParam(granularity);

        return isMonthly ? this.getHeaderForMonthlyData(period) : this.getHeaderForWeeklyData(period);
    }

    getHeaderForMonthlyData(period: IPaxPeriodColumn): string {
        const year = period.period.slice(0, 4);
        const monthNumber = Number(period.period.slice(4, 6));
        const month = MONTH_NAMES_SHORT[monthNumber - 1];
        return `${month}-${year}`;
    }

    getHeaderForWeeklyData(period: IPaxPeriodColumn): string {
        const year = period.period.slice(0, 4);
        const weekNumber = Number(period.period.slice(4, 6));
        return `Week ${weekNumber}/${year}`;
    }
}
