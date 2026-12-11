import { IGridColumn } from 'app/shared/models/grid-column.model';

const FILE_NAME_COLUMN: IGridColumn = {
    field: 'fileName',
    header: 'File Name',
    type: 'text'
};

const LAST_MODIFIED_BY_COLUMN: IGridColumn = {
    field: 'lastModifiedBy',
    header: 'Last Modified By',
    type: 'text'
};

const LAST_MODIFIED_DATE_COLUMN: IGridColumn = {
    field: 'lastModifiedDate',
    header: 'Last Modified Date',
    type: 'date'
};

export const USER_GUIDE_UPLOAD_HISTORY_COLUMNS: IGridColumn[] = [
    FILE_NAME_COLUMN,
    LAST_MODIFIED_BY_COLUMN,
    LAST_MODIFIED_DATE_COLUMN
];