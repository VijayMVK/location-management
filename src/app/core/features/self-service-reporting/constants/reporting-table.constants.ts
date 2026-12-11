import {IGridColumn} from 'app/shared/models/grid-column.model';

export const REPORTING_SCROLLABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Scope',
        field: 'scope',
        sortable: true,
        sortField: 'scope',
        filterField: 'scope',
        filterType: 'multiselect',
        filterOptions: 'scopeOptions',
        type: 'string',
        labelToDisplay: 'label',
        labelComposition: ['name'],
        columnSize: 100,
        icon: 'icon',
        iconClass: 'iconClass',
        reorderable: true,
        resizable: true
    },
    {
        header: 'Report Name',
        field: 'reportName',
        sortable: true,
        sortField: 'reportName',
        filterField: 'reportName',
        filterType: 'text',
        type: 'string',
        columnSize: 100,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Report Description',
        field: 'reportDescription',
        sortable: true,
        sortField: 'reportDescription',
        type: 'string',
        columnSize: 300,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Actions',
        field: 'reportType',
        type: 'buttons',
        columnSize: 200,
        resizable: true,
        reorderable: true
    }
];
