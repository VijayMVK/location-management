import {IGridColumn} from 'app/shared/models/grid-column.model';

export const REPORTING_SCROLLABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Report Name',
        field: 'reportId',
        sortable: true,
        shouldBeTitleCase: true,
        sortField: 'reportId.reportType',
        type: 'object',
        labelToDisplay: 'reportType',
        columnSize: 200,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Report request date',
        field: 'requestedAt',
        sortable: true,
        sortField: 'requestedAt',
        type: 'date',
        columnSize: 200,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Report generated date',
        field: 'processedAt',
        sortable: true,
        sortField: 'processedAt',
        type: 'date',
        columnSize: 200,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Status',
        field: 'status',
        sortable: true,
        sortField: 'status',
        type: 'status',
        shouldBeTitleCase: true,
        columnSize: 150,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Actions',
        type: 'buttons',
        columnSize: 200,
        field: 'reportId',
        labelToDisplay: 'reportType',
        filterMatchMode: 'id',
        resizable: true,
        reorderable: true
    }
];
