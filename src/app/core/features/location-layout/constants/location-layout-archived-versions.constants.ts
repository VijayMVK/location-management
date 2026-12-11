import { IGridColumn } from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { FIELD_TYPE } from 'app/shared/enums/field-type.enum';

const VERSION_NAME: IGridColumn = {
    header: 'Version Name',
    field: 'name',
    sortable: true,
    sortField: 'name',
    filterField: 'name',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140,
    reorderable: true,
    resizable: true
};

const START_DATE: IGridColumn = {
    header: 'Start Date',
    field: 'startDate',
    sortable: true,
    sortField: 'startDate',
    filterField: 'startDate',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 180,
    reorderable: true,
    resizable: true
};

const END_DATE: IGridColumn = {
    header: 'End Date',
    field: 'endDate',
    sortable: true,
    sortField: 'endDate',
    filterField: 'endDate',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 180,
    reorderable: true,
    resizable: true
};

const CREATED_BY: IGridColumn = {
    header: 'Created By',
    field: 'createdBy',
    sortable: true,
    sortField: 'createdBy',
    filterField: 'createdBy',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140,
    reorderable: true,
    resizable: true
};

const CREATED_ON: IGridColumn = {
    header: 'Created On',
    field: 'createdDate',
    sortable: true,
    sortField: 'createdDate',
    filterField: 'createdOn',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 180,
    reorderable: true,
    resizable: true
};

const LAST_UPDATED_BY: IGridColumn = {
    header: 'Last Updated By',
    field: 'lastModifiedBy',
    sortable: true,
    sortField: 'lastModifiedBy',
    filterField: 'lastUpdatedBy',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140,
    reorderable: true,
    resizable: true
};

const LAST_UPDATED_ON: IGridColumn = {
    header: 'Last Updated On',
    field: 'lastModifiedDate',
    sortable: true,
    sortField: 'lastModifiedDate',
    filterField: 'lastUpdatedOn',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 80,
    reorderable: true,
    resizable: true
};

const BUTTONS: IGridColumn = {
    header: '',
    field: 'buttons',
    type: FIELD_TYPE.BUTTONS,
    columnSize: 80,
    resizable: true,
    reorderable: true
};

export const LOCATION_LAYOUT_ARCHIVED_VERSIONS_COLUMNS: IGridColumn[] = [
    VERSION_NAME,
    START_DATE,
    END_DATE,
    CREATED_BY,
    CREATED_ON,
    LAST_UPDATED_BY,
    LAST_UPDATED_ON,
    BUTTONS
];
