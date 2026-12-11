import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
    name: 'noLayoutsSelected',
    standalone: true
})
export class NoLayoutsSelectedPipe implements PipeTransform {
    transform(selectedIds: number[]): boolean {
        return !selectedIds?.length;
    }
}
