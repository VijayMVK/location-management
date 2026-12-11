import { Pipe, PipeTransform, inject } from '@angular/core';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';
import { Calendar } from 'primeng/calendar';

@Pipe({
    name: 'paxLowerYear',
    standalone: true
})
export class PaxLowerYearPipe implements PipeTransform {
    private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);


    transform(calendar: Calendar): boolean {
        if (!calendar) {
            return false;
        }
        return this.paxOverviewParamsService.isLowestYear(calendar);
    }
}
