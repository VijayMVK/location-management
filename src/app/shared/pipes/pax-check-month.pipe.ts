import { Pipe, PipeTransform, inject } from '@angular/core';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';

@Pipe({
    name: 'paxCheckMonth',
    standalone: true
})
export class PaxCheckMonthPipe implements PipeTransform {
    private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);


    transform(granularity: IPaxData): boolean {
        if (!granularity) {
            return false;
        }
        return this.paxOverviewParamsService.getIsMonthlyParam(granularity);
    }
}
