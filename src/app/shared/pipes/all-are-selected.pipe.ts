import { Pipe, PipeTransform } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';

@Pipe({
    name: 'allAreSelected',
    pure: true,
    standalone: true
})
export class AllAreSelectedPipe implements PipeTransform {
    transform(filters: { header: string; field: string; isVisible: boolean }[], event: MatCheckboxChange): boolean {
        if (!filters || !Array.isArray(filters) || !event) {
            return false;
        }
        return filters.every(field => field?.isVisible);
    }
}
