import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

export const OPERATIONS_ALL_COLUMNS: IGridColumn[] = [
    {
        header: '',
        field: 'checkbox',
        columnSize: 45,
        filterType: FILTER_TYPE.CLEAR_CHECKBOX,
        type: 'checkbox',
        resizable: true,
        frozen: true,
    },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 80,
        resizable: true,
        frozen: true,
    },
    {
        header: 'Code',
        field: 'code',
        sortable: true,
        sortField: 'code',
        filterField: 'code',
        filterType: 'text',
        type: 'string',
        columnSize: 325,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Avolta Operation Name',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        filterType: 'text',
        type: 'string',
        columnSize: 350,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Country',
        field: 'country',
        sortable: true,
        sortField: 'country',
        filterField: 'country',
        filterType: 'multiselect',
        filterOptions: 'countryOptions',
        type: 'object',
        labelToDisplay: 'label',
        labelComposition: ['code', 'name'],
        columnSize: 350,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Companies',
        field: 'companies',
        type: 'companiesPopUp',
        columnSize: 325,
        resizable: true,
        reorderable: true,
    },
    {
        header: 'Transit Locations',
        field: 'transitLocations',
        type: 'transitLocationsPopUp',
        columnSize: 325,
        resizable: true,
        reorderable: true,
    },
];















