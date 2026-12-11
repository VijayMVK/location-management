import {IGridColumn} from 'app/shared/models/grid-column.model';

export const PAX_DESTINATION_FROZEN_COLUMNS: IGridColumn[] = [
    {
        header: 'Subregion',
        field: 'subregion',
        type: 'object',
        labelToDisplay: 'label',
        columnSize: 250,
        sortable: true,
        sortField: 'subregion',
        frozen: true
    },
    {
        header: 'Country',
        field: 'country',
        type: 'object',
        labelToDisplay: 'label',
        columnSize: 250,
        sortable: true,
        sortField: 'country',
        frozen: true
    },
    {
        header: 'Company',
        field: 'company',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'company.code',
        columnSize: 250,
        frozen: true
    },
    {
        header: 'Operation',
        field: 'operation',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'operation.code',
        columnSize: 250,
        frozen: true
    },
    {
        header: 'Destination Country',
        field: 'destinationCountry',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'destinationCountry.code',
        columnSize: 250,
        frozen: true
    }
];

export const PAX_DESTINATION_MONTH_COLUMN: IGridColumn = {
    field: 'value',
    type: 'paxValue',
    columnSize: 115,
    frozen: true
};
