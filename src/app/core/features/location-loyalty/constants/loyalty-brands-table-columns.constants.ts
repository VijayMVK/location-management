import {IGridColumn} from 'app/shared/models/grid-column.model';

export const BRANDS_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Name',
        field: 'name',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Region',
        field: 'region',
        type: 'string',
        reorderable: true
    }
];
