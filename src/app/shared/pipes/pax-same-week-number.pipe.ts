import { Pipe, PipeTransform, inject } from '@angular/core';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';

@Pipe({
    name: 'paxSameWeekNumber',
    standalone: true
})
export class PaxSameWeekNumberPipe implements PipeTransform {
    private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);


    transform(calendarDate: string | number | Date, periodDate: Date): boolean {
        if (!calendarDate || !periodDate) {
            return false;
        }
        return this.paxOverviewParamsService.hasTheSameWeekNumber(calendarDate, periodDate);
    }
}
