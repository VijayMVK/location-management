import { Pipe, PipeTransform } from '@angular/core';
import { IOgDiscrepancy } from 'app/shared/models/organic-growth-general-info.model';

@Pipe({
    name: 'warning',
    standalone: true
})
export class WarningPipe implements PipeTransform {
    transform(discrepancies: IOgDiscrepancy[] | null): string {
        return discrepancies
            .map(discrepancy =>
                discrepancy?.reason?.message ? discrepancy.reason.message.replace(String.raw`\n`, '\n') : ''
            )
            .filter(Boolean)
            .join(' \n\n');
    }
}
