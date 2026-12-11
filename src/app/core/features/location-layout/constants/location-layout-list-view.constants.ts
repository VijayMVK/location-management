import { IGridColumn } from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { FIELD_TYPE } from 'app/shared/enums/field-type.enum';

const CHECKBOX: IGridColumn = {
    header: '',
    field: 'checkbox',
    columnSize: 45,
    type: FIELD_TYPE.CHECKBOX,
    frozen: true
};

const PENDING_DELETION: IGridColumn = {
    header: '',
    field: 'pendingDeletion',
    type: 'deletion',
    columnSize: 40,
    frozen: true
};

const BUTTONS: IGridColumn = {
    header: '',
    field: 'buttons',
    type: 'actions',
    columnSize: 40,
    frozen: true
};

const ID: IGridColumn = {
    header: 'ID',
    field: 'id',
    sortable: true,
    sortField: 'id',
    filterField: 'id',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 160,
    reorderable: true
};

const FILE_NAME: IGridColumn = {
    header: 'File Name',
    field: 'name',
    sortable: true,
    sortField: 'name',
    filterField: 'name',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true
};

const FILE_DESCRIPTION: IGridColumn = {
    header: 'File Description',
    field: 'fileDescription',
    sortable: true,
    sortField: 'fileDescription',
    filterField: 'fileDescription',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true
};

const FILE_EXTENSION: IGridColumn = {
    header: 'File Extension',
    field: 'fileExtension',
    sortable: true,
    sortField: 'fileExtension',
    filterField: 'fileExtension',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true
};

const FILE_TYPE: IGridColumn = {
    header: 'File Type',
    field: 'fileType',
    sortable: true,
    sortField: 'fileType',
    filterField: 'fileType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true
};

const FILE_SIZE: IGridColumn = {
    header: 'File Size',
    field: 'fileSize',
    sortable: true,
    sortField: 'fileSize',
    filterField: 'fileSize',
    filterType: FILTER_TYPE.TEXT,
    type: 'fileSize',
    columnSize: 130,
    reorderable: true
};

const PENDING_DELETION_DATE: IGridColumn = {
    header: 'Pending Deletion Date',
    field: 'pendingDeletionDate',
    sortable: true,
    sortField: 'pendingDeletionDate',
    filterField: 'pendingDeletionDate',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 180,
    reorderable: true
};

const UPLOADED_ON: IGridColumn = {
    header: 'Uploaded on',
    field: 'createdDate',
    sortable: true,
    sortField: 'createdDate',
    filterField: 'createdDate',
    filterType: 'date',
    type: FIELD_TYPE.DATE,
    columnSize: 180,
    reorderable: true
};

const UPLOADED_BY: IGridColumn = {
    header: 'Uploaded by',
    field: 'createdBy',
    sortable: true,
    sortField: 'createdBy',
    filterField: 'createdBy',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true
};

export const FILES_ALL_COLUMNS: IGridColumn[] = [
    CHECKBOX,
    PENDING_DELETION,
    BUTTONS,
    ID,
    FILE_NAME,
    FILE_DESCRIPTION,
    FILE_EXTENSION,
    FILE_TYPE,
    FILE_SIZE,
    PENDING_DELETION_DATE,
    UPLOADED_ON,
    UPLOADED_BY
];
