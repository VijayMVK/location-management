import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';
import { FIELD_TYPE } from 'app/shared/enums/field-type.enum';

const CHECKBOX: IGridColumn = {
    header: '',
    field: 'checkbox',
    columnSize: 45,
    type: FIELD_TYPE.CHECKBOX,
    filterType: FILTER_TYPE.CLEAR_CHECKBOX,
    frozen: true,
    hiddenFor: [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER]
};

const BUTTONS: IGridColumn = {
    header: '',
    field: 'buttons',
    type: FIELD_TYPE.BUTTONS,
    columnSize: 80,
    frozen: true
};

const COMPANY_STATUS: IGridColumn = {
    header: 'Company Status',
    field: 'companyStatus',
    sortable: true,
    sortField: 'companyStatus',
    filterField: 'companyStatuses',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'companyStatusOptions',
    type: 'highlight',
    columnSize: 100,
    titlecase: true,
    reorderable: true
};

const GROUP: IGridColumn = {
    header: 'Group',
    field: 'group',
    sortable: true,
    sortField: 'group',
    filterField: 'group',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 100,
    reorderable: true
};

const COMPANY_CODE: IGridColumn = {
    header: 'Company Code',
    field: 'companyCode',
    sortable: true,
    sortField: 'companyCode',
    filterField: 'companyCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 150,
    reorderable: true,
    showUnderscore: true
};

const COMPANY_DESCRIPTION: IGridColumn = {
    header: 'Company Description',
    field: 'companyName',
    sortable: true,
    sortField: 'companyName',
    filterField: 'companyDescription',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200,
    reorderable: true,
    showUnderscore: true
};

const COMPANY_TYPE: IGridColumn = {
    header: 'Company Type',
    field: 'companyType',
    type: FIELD_TYPE.STRING,
    sortable: true,
    sortField: 'companyType',
    filterField: 'companyTypes',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'companyTypeOptions',
    columnSize: 120,
    reorderable: true
};

const SAP_CODE: IGridColumn = {
    header: 'SAP Code',
    field: 'sapCode',
    sortable: true,
    sortField: 'sapCode',
    filterField: 'sapCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 120,
    reorderable: true,
    showUnderscore: true
};

const REGION: IGridColumn = {
    header: 'Region',
    field: 'regionFull',
    sortable: true,
    sortField: 'regionCode',
    filterField: 'region',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'regionOptions',
    type: 'text',
    isObject: true,
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true
};

const SUBREGION: IGridColumn = {
    header: 'Subregion',
    field: 'subregionFull',
    sortable: true,
    sortField: 'subregionCode',
    filterField: 'subregion',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'subregionOptions',
    type: 'text',
    isObject: true,
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true
};

const BUSINESS_UNIT: IGridColumn = {
    header: 'Business Unit',
    field: 'businessUnitFull',
    sortable: true,
    sortField: 'businessUnitCode',
    filterField: 'businessUnit',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'businessUnitOptions',
    type: 'text',
    isObject: true,
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true
};

const CLUSTER: IGridColumn = {
    header: 'Cluster',
    field: 'clusterFull',
    sortable: true,
    sortField: 'clusterCode',
    filterField: 'cluster',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'clusterOptions',
    type: 'text',
    isObject: true,
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true
};

const DIVISION: IGridColumn = {
    header: 'Division',
    field: 'divisionFull',
    sortable: true,
    sortField: 'divisionCode',
    filterField: 'division',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'divisionOptions',
    type: FIELD_TYPE.STRING,
    isObject: true,
    labelComposition: ['code', 'name'],
    columnSize: 150,
    reorderable: true
};

const CFIN_CODE: IGridColumn = {
    header: 'CFIN Code',
    field: 'hfmCode',
    sortable: true,
    sortField: 'hfmCode',
    filterField: 'hfmCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 130,
    reorderable: true,
    showUnderscore: true
};

const COUNTRY: IGridColumn = {
    header: 'Country',
    field: 'countryFull',
    sortable: true,
    sortField: 'countryCode',
    filterField: 'country',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'countryOptions',
    type: FIELD_TYPE.STRING,
    isObject: true,
    labelComposition: ['code', 'name'],
    columnSize: 165,
    reorderable: true
};

const locationsPopUp = (header: string, field: string): IGridColumn => ({
    header,
    field,
    type: 'locationsPopUp',
    columnSize: 120,
    reorderable: true
});

const TOTAL_LOCATIONS = locationsPopUp('Total Locations', 'allLocations');
const APPROVED_LOCATIONS = locationsPopUp('Approved Locations', 'submittedLocations');
const OPEN_LOCATIONS = locationsPopUp('Open Locations', 'openLocations');
const PLANNED_LOCATIONS = locationsPopUp('Planned Locations', 'plannedLocations');
const CLOSED_LOCATIONS = locationsPopUp('Closed Locations', 'closedLocations');

const REQUEST_STATUS: IGridColumn = {
    header: 'Request Status',
    field: 'requestStatus',
    sortable: true,
    sortField: 'requestStatus',
    type: FIELD_TYPE.STRING,
    filterField: 'requestStatuses',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'requestStatusOptions',
    columnSize: 110,
    reorderable: true
};

const LAST_MODIFIED: IGridColumn = {
    header: 'Last Modified',
    field: 'lastModifiedDate',
    sortable: true,
    sortField: 'lastModifiedDate',
    filterField: 'lastModifiedDate',
    filterType: FILTER_TYPE.DATE_RANGE,
    type: FIELD_TYPE.DATE,
    columnSize: 170,
    reorderable: true
};

const ENTITY_STATUS: IGridColumn = {
    header: 'Entity Status',
    field: 'entityStatus',
    type: 'entityStatus',
    sortable: true,
    sortField: 'entityStatus',
    filterField: 'entityStatuses',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'entityStatusOptions',
    columnSize: 140,
    reorderable: true
};

export const COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS: IGridColumn[] = [
    CHECKBOX,
    BUTTONS,
    COMPANY_STATUS,
    GROUP,
    COMPANY_CODE,
    COMPANY_DESCRIPTION,
    COMPANY_TYPE,
    SAP_CODE,
    REGION,
    SUBREGION,
    BUSINESS_UNIT,
    CLUSTER,
    DIVISION,
    CFIN_CODE,
    COUNTRY,
    TOTAL_LOCATIONS,
    APPROVED_LOCATIONS,
    OPEN_LOCATIONS,
    PLANNED_LOCATIONS,
    CLOSED_LOCATIONS,
    REQUEST_STATUS,
    LAST_MODIFIED,
    ENTITY_STATUS
];
