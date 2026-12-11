import { Pipe, PipeTransform, inject } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import { PaxGridService } from 'app/core/features/pax/services/pax-grid.service';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';

@Pipe({
    name: 'paxEstimate',
    standalone: true
})
export class PaxEstimatePipe implements PipeTransform {
    private readonly paxGridService = inject(PaxGridService);


    transform(rowData, col: IPaxByTerminalGridColumn, granularity: IPaxData): boolean {
        const currentPeriod = rowData?.periods?.find(
            (period: IPaxPeriodColumn) => col.header === this.paxGridService.getColumnHeader(period, granularity)
        );
        return currentPeriod?.isEstimated;
    }
}
