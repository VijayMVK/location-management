import { Pipe, PipeTransform } from '@angular/core';
import { HISTORY_EXPANDABLE_FIELDS } from 'app/shared/constants/location-management-history-table.constants';

@Pipe({
    name: 'historyFieldExpandable',
    pure: true,
    standalone: true
})
export class HistoryFieldExpandablePipe implements PipeTransform {
    transform(fieldName: string): boolean {
        return HISTORY_EXPANDABLE_FIELDS.includes(fieldName);
    }
}
