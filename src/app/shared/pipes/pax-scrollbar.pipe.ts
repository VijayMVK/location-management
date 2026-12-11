import { Pipe, PipeTransform, inject } from '@angular/core';
import { Table } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { HelperService } from 'app/core/services/helper.service';

@Pipe({
    name: 'paxScrollbar',
    standalone: true
})
export class PaxScrollbarPipe implements PipeTransform {
    private readonly helperService = inject(HelperService);


    transform(mainStoreTable: Table | TreeTable, checkHorizontalScrollbar: boolean): boolean {
        if (!mainStoreTable) {
            return false;
        }
        if (checkHorizontalScrollbar) {
            return this.helperService.gridHasHorizontalScrollbar(mainStoreTable);
        } else {
            return this.helperService.gridHasVerticalScrollbar(mainStoreTable);
        }
    }
}
