import { Injectable } from '@angular/core';
import { Table } from 'primeng/table';
import { IGridColumn } from 'app/shared/models/grid-column.model';

@Injectable({ providedIn: 'root' })
export class ConfigTableFilterService {
    filter(table: Table, value: any, col: IGridColumn, filterType: string): void {
        table?.filter(value, col.filterField, filterType);
    }
}

