import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';

export const PAX_BY_TERMINAL_FROZEN_COLUMNS: IPaxByTerminalGridColumn[] = [
    {
        header: 'Subregion',
        field: 'subregion',
        type: 'object',
        labelToDisplay: 'label',
        columnSize: 200,
        isExpandable: true
    },
    {
        header: 'Country',
        field: 'country',
        type: 'object',
        labelToDisplay: 'label',
        columnSize: 120,
        isExpandable: false
    },
    {
        header: 'Company',
        field: 'company',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'company.label',
        columnSize: 160,
        isExpandable: true
    },
    {
        header: 'Operation',
        field: 'operation',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'operation.label',
        columnSize: 170,
        isExpandable: true
    },
    {
        header: 'Terminal',
        field: 'terminal',
        type: 'object',
        labelToDisplay: 'label',
        sortable: true,
        sortField: 'terminal.label',
        columnSize: 110,
        isExpandable: true
    },
    {
        header: 'Terminal Passenger Type',
        field: 'terminalPassengerType',
        type: 'string',
        sortable: true,
        sortField: 'terminalPassengerType',
        columnSize: 150
    },
    {
        header: 'Global Store Code',
        field: 'globalCode',
        type: 'string',
        sortable: true,
        sortField: 'globalCode',
        columnSize: 130
    },
    {
        header: 'Global Store Name',
        field: 'globalName',
        type: 'string',
        sortable: true,
        sortField: 'globalName',
        columnSize: 130
    }
];

export const PAX_BY_TERMINAL_PERIOD_COLUMN: IPaxByTerminalGridColumn = {
    field: 'value',
    type: 'paxValue',
    columnSize: 70
};
