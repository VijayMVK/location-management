import { Pipe, PipeTransform, inject } from '@angular/core';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';

@Pipe({
    name: 'paxWeekNumberFormat',
    standalone: true
})
export class PaxWeekNumberFormatPipe implements PipeTransform {
    private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);


    transform(date: Date): string {
        if (!date) {
            return '';
        }
        return this.paxOverviewParamsService.getWeekNumberFormat(date);
    }
}
