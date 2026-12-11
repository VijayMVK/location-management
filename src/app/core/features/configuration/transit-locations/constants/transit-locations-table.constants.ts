import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

export const TRANSIT_LOCATIONS_ALL_COLUMNS: IGridColumn[] = [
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
        columnSize: 80,
        resizable: true,
        frozen: true,
    },
    {
        header: 'Transit Location Type',
        field: 'type',
        sortable: true,
        sortField: 'type',
        filterField: 'type',
        filterType: 'multiselect',
        filterOptions: 'transitLocationTypeOptions',
        labelToDisplay: 'label',
        labelComposition: ['name'],
        type: 'object',
        columnSize: 260,
        reorderable: true,
        resizable: true,
        shouldBeTitleCase: true,
    },
    {
        header: 'IATA/Code',
        field: 'iata',
        sortable: true,
        sortField: 'iata',
        filterField: 'iata',
        filterType: 'text',
        type: 'string',
        columnSize: 230,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Description',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        filterType: 'text',
        type: 'string',
        columnSize: 265,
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
        columnSize: 230,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Cities',
        field: 'cities',
        filterField: 'cities',
        filterType: 'multiselect',
        filterOptions: 'cityOptions',
        type: 'object',
        labelToDisplay: 'name',
        labelComposition: ['name'],
        columnSize: 230,
        reorderable: true,
        resizable: true,
    },
    {
        header: 'Terminals',
        field: 'terminals',
        type: 'terminalsPopUp',
        columnSize: 230,
        resizable: true,
        reorderable: true,
    },
];















