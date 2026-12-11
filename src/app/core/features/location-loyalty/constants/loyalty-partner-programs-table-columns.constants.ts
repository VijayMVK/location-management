import {IGridColumn} from 'app/shared/models/grid-column.model';

export const PARTNER_PROGRAMS_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Participating Partner Program',
        field: 'code',
        type: 'string',
        reorderable: true
    }
];
