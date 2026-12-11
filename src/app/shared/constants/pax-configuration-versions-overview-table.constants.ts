import {IGridColumn} from 'app/shared/models/grid-column.model';

export const PAX_CONFIGURATION_VERSIONS_OVERVIEW_COLUMNS: IGridColumn[] = [
    {
        header: 'Name',
        field: 'name',
        type: 'string',
        sortable: true,
        sortField: 'name',
        resizable: true,
        reorderable: true,
        columnSize: 100
    },
    {
        header: 'Start Date',
        field: 'startDate',
        type: 'date',
        sortable: true,
        sortField: 'startDate',
        resizable: true,
        reorderable: true,
        columnSize: 100
    },
    {
        header: 'End Date',
        field: 'endDate',
        sortable: true,
        sortField: 'endDate',
        type: 'date',
        resizable: true,
        reorderable: true,
        columnSize: 100
    },
    {
        header: '',
        field: '',
        sortable: false,
        type: 'actions',
        resizable: true,
        reorderable: true,
        columnSize: 80
    }
];
