import {IGridColumn} from 'app/shared/models/grid-column.model';

const HISTORY: IGridColumn = {
    header: 'History',
    field: 'history',
    type: 'expandable',
    sortable: true,
    sortField: 'history',
    resizable: true
};
const UPDATED_DATE: IGridColumn = {
    header: 'Updated Date',
    field: 'lastUpdatedDate',
    type: 'date',
    sortable: true,
    sortField: 'lastUpdatedDate',
    resizable: true
};
const UPDATED_BY: IGridColumn = {
    header: 'Updated By',
    field: 'lastUpdatedBy',
    sortable: true,
    sortField: 'lastUpdatedBy',
    type: 'user',
    resizable: true
};

export const HISTORY_STANDARD_COLUMNS: IGridColumn[] = [
    HISTORY,
    UPDATED_DATE,
    UPDATED_BY
];
