import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'rowSelected',
    pure: true,
    standalone: true
})
export class RowSelectedPipe implements PipeTransform {
    transform(selectedIds: number[], id: number): boolean {
        return selectedIds?.includes(id);
    }
}
