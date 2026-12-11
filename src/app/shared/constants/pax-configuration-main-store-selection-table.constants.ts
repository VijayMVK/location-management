import {IGridColumn} from 'app/shared/models/grid-column.model';

export const MAIN_STORE_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Main Store',
        field: 'mainLocation',
        type: 'radio',
        reorderable: true,
        resizable: true,
        columnSize: 60
    },
    {
        header: 'Global Store Name',
        field: 'globalName',
        type: 'string',
        sortable: true,
        sortField: 'globalName',
        reorderable: true,
        resizable: true,
        columnSize: 105
    },
    {
        header: 'Global Store Code',
        field: 'globalCode',
        type: 'string',
        sortable: true,
        sortField: 'globalCode',
        reorderable: true,
        resizable: true,
        columnSize: 105
    },
    {
        header: 'Local Store Name',
        field: 'localStoreName',
        type: 'string',
        sortable: true,
        sortField: 'localStoreName',
        reorderable: true,
        resizable: true,
        columnSize: 100
    },
    {
        header: 'Local Store Code',
        field: 'localShopCode',
        type: 'string',
        sortable: true,
        sortField: 'localShopCode',
        reorderable: true,
        resizable: true,
        columnSize: 100
    }
];
