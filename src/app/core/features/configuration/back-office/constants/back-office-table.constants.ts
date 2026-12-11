import {IGridColumn} from 'app/shared/models/grid-column.model';

export const BACK_OFFICE_ALL_COLUMNS: IGridColumn[] = [
    // {
    //     header: '',
    //     field: 'checkbox',
    //     columnSize: 40,
    //     type: 'checkbox',
    //     resizable: true,
    //     frozen: true,
    // },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 80,
        resizable: true,
        frozen: true,
    },
    {
        header: 'Country Name',
        field: 'country',
        sortable: true,
        sortField: 'country.name',
        filterField: 'countryName',
        filterType: 'text',
        type: 'object',
        labelToDisplay: 'label',
        labelComposition: ['code', 'name'],
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Branch',
        field: 'branch',
        sortable: true,
        sortField: 'branch.name',
        filterField: 'branchName',
        filterType: 'text',
        type: 'object',
        labelToDisplay: 'label',
        labelComposition: ['code', 'name'],
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Company',
        field: 'company',
        sortable: true,
        sortField: 'company.name',
        filterField: 'companyName',
        filterType: 'text',
        type: 'object',
        labelToDisplay: 'label',
        labelComposition: ['code', 'name'],
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'BackOffice',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        labelToDisplay: 'label',
        filterType: 'text',
        type: 'string',
        columnSize: 360,
        reorderable: true,
        resizable: true,
    },
];















