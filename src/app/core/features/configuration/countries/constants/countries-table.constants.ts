import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

export const COUNTRIES_ALL_COLUMNS: IGridColumn[] = [
    {
        header: '',
        field: 'checkbox',
        filterType: FILTER_TYPE.CLEAR_CHECKBOX,
        columnSize: 45,
        type: 'checkbox',
        resizable: true,
        frozen: true
    },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 80,
        resizable: true,
        frozen: true
    },
    {
        header: 'Country Name',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        filterType: 'text',
        type: 'country-name',
        columnSize: 360,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Country ISO 2',
        field: 'code',
        sortable: true,
        sortField: 'code',
        filterField: 'code',
        filterType: 'text',
        type: 'string',
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Country ISO 3',
        field: 'codeIso',
        sortable: true,
        sortField: 'codeIso',
        filterField: 'codeIso',
        filterType: 'text',
        type: 'string',
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Alternate Code',
        field: 'codeAlternative',
        sortable: true,
        sortField: 'codeAlternative',
        filterField: 'codeAlternative',
        filterType: 'text',
        type: 'string',
        columnSize: 330,
        reorderable: true,
        resizable: true,
    },
];















