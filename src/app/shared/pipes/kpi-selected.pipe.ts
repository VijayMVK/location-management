import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'kpiSelected',
    pure: true,
    standalone: true
})
export class KpiSelectedPipe implements PipeTransform {
    transform(statusList: string | string[], selectedKpi: string | string[]): boolean {
        return selectedKpi === statusList;
    }
}
