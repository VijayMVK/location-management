import {IGridColumn} from 'app/shared/models/grid-column.model';

export const MULTI_BRAND_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Name',
        field: 'description',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Region',
        field: 'brandRegion',
        type: 'string',
        reorderable: true
    },
];

export const FB_MULTI_BRAND_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Region',
        field: 'brandRegion',
        type: 'string',
        reorderable: true
    },
];
