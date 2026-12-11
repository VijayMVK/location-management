import { Pipe, PipeTransform, inject } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';
import { PaxGridService } from 'app/core/features/pax/services/pax-grid.service';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';
import { IPaxByDestinationGridColumn } from 'app/shared/models/pax-by-destination-column.model';

@Pipe({
    name: 'paxPeriodValue',
    standalone: true
})
export class PaxPeriodValuePipe implements PipeTransform {
    private readonly paxGridService = inject(PaxGridService);


    transform(rowData, col: IPaxByTerminalGridColumn | IPaxByDestinationGridColumn, granularity: IPaxData, isPaxByDestination?: boolean): number {
        const data = isPaxByDestination ? rowData?.values : rowData?.periods;
        const currentPeriod = data?.find(
            (period: IPaxPeriodColumn) => col.header === this.paxGridService.getColumnHeader(period, granularity)
        );
        return currentPeriod?.value || 0;
    }
}
