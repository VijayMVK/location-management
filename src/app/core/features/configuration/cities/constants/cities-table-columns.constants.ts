import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

export const CITIES_ALL_COLUMNS: IGridColumn[] = [
    {
        header: '',
        field: 'checkbox',
        filterType: FILTER_TYPE.CLEAR_CHECKBOX,
        columnSize: 45,
        type: 'checkbox',
        resizable: true,
        frozen: true,
    },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 40,
        resizable: true,
        frozen: true,
    },
    {
        header: 'Name',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'cityName',
        filterType: 'text',
        type: 'string',
        columnSize: 630,
        reorderable: true,
        resizable: true,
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
];















