import { Pipe, PipeTransform } from '@angular/core';
import {IGridColumn} from 'app/shared/models/grid-column.model';

@Pipe({
    name: 'isHyperLinkColumn',
    pure: true,
    standalone: true
})
export class IsHyperLinkColumnPipe implements PipeTransform {
    private readonly hyperLinkColumns = ['globalName'];

    transform(column: IGridColumn): boolean {
        return this.hyperLinkColumns.includes(column.field);
    }
}
