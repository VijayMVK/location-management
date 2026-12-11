import {IGridColumn} from 'app/shared/models/grid-column.model';

export const OPERATIONS_COMPANIES_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Company Code',
        field: 'code',
        type: 'string',
        columnSize: 130,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Company Description',
        field: 'name',
        type: 'string',
        columnSize: 130,
        reorderable: true,
        resizable: true
    }
];

export const OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Transit Location Type',
        field: 'type',
        type: 'string',
        columnSize: 130,
        reorderable: true,
        resizable: true,
        shouldBeTitleCase: true
    },
    {
        header: 'Transit Location Description',
        field: 'name',
        type: 'string',
        columnSize: 130,
        reorderable: true,
        resizable: true
    }
];
















