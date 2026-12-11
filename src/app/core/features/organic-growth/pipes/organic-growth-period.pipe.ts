import { Pipe, PipeTransform, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MONTH_YEAR_FORMAT } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';

@Pipe({
    name: 'period',
    standalone: true
})
export class PeriodPipe implements PipeTransform {
    private readonly datePipe = inject(DatePipe);

    transform(period: number | string): string {
        if (period) {
            period = period.toString();
            const fullDate = [period.slice(0, 4), '-', period.slice(4), '-01'].join('');
            return this.datePipe.transform(fullDate, MONTH_YEAR_FORMAT) || '';
        }
        return '';
    }
}
