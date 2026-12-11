import {IGridColumn} from 'app/shared/models/grid-column.model';

export const BRANCH_ALL_COLUMNS: IGridColumn[] = [
    // {
    //     header: '',
    //     field: 'checkbox',
    //     columnSize: 45,
    //     type: 'checkbox',
    //     resizable: true,
    //     frozen: true,
    // },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 40,
        resizable: true,
        frozen: true,
    },
    {
        header: 'Country',
        field: 'country',
        sortable: true,
        sortField: 'country.name',
        filterField: 'countryName',
        filterType: 'text',
        type: 'object',
        labelToDisplay: 'label',
        labelComposition: ['code', 'name'],
        columnSize: 665,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Branch',
        field: 'name',
        sortable: true,
        labelToDisplay: 'label',
        sortField: 'name',
        filterField: 'branchName',
        filterType: 'text',
        type: 'string',
        columnSize: 630,
        reorderable: true,
        resizable: true,
    },
];















