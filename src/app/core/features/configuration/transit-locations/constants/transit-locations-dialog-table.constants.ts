import {IGridColumn} from 'app/shared/models/grid-column.model';

export const TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Code',
        field: 'code',
        type: 'string',
        columnSize: 130,
        resizable: true,
        reorderable: true
    },
    {
        header: 'Terminal Description',
        field: 'name',
        type: 'string',
        columnSize: 130,
        resizable: true,
        reorderable: true
    }
];
















