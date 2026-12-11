import {IGridColumn} from 'app/shared/models/grid-column.model';

export const HISTORY_STANDARD_COLUMNS: IGridColumn[] = [
    {
        header: 'History',
        field: 'history',
        type: 'expandable',
        sortable: true,
        sortField: 'history',
        resizable: true
    },
    {
        header: 'Updated Date',
        field: 'updatedDate',
        type: 'date',
        sortable: true,
        sortField: 'updatedDate',
        resizable: true
    },
    {
        header: 'Updated By',
        field: 'updatedBy',
        sortable: true,
        sortField: 'updatedBy',
        type: 'user',
        resizable: true
    }
];
