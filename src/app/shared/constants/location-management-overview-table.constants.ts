import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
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
    columnSize: 120,
    frozen: true
};
const LOCATION_STATUS: IGridColumn = {
    header: 'Location Status',
    field: 'locationStatus',
    sortable: true,
    sortField: 'locationStatus',
    filterField: 'locationStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'locationStatusOptions',
    columnSize: 125,
    showHighlight: true,
    frozen: true
};
const GLOBAL_NAME: IGridColumn = {
    header: 'Global Name',
    field: 'globalName',
    sortable: true,
    sortField: 'globalName',
    filterField: 'globalName',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 160,
    frozen: true
};
const GLOBAL_SHOP_CODE: IGridColumn = {
    header: 'Global Shop Code',
    field: 'globalCode',
    sortable: true,
    sortField: 'globalCode',
    filterField: 'globalShopCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140
};
const SAP_SITE_CODE: IGridColumn = {
    header: 'Sap Site Code',
    field: 'sapSiteCode',
    sortable: true,
    sortField: 'sapSiteCode',
    filterField: 'sapSiteCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 120
};
const CFIN_SITE_CODE: IGridColumn = {
    header: 'CFIN Site Code',
    field: 'hfmCode',
    sortable: true,
    sortField: 'hfmCode',
    filterField: 'hfmShopCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200,
    showUnderscore: true
};
const LOCAL_NAME: IGridColumn = {
    header: 'Local Name',
    field: 'localStoreName',
    sortable: true,
    sortField: 'localStoreName',
    filterField: 'localStoreName',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const LOCAL_SITE_CODE: IGridColumn = {
    header: 'Local Site Code',
    field: 'localShopCode',
    sortable: true,
    sortField: 'localShopCode',
    filterField: 'localShopCode',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140,
    showUnderscore: true
};
const REGION: IGridColumn = {
    header: 'Region',
    field: 'region',
    sortable: true,
    sortField: 'regionCode',
    filterField: 'region',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'regions',
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name', 'shortName'],
    columnSize: 200
};
const SUBREGION: IGridColumn = {
    header: 'Sub Region',
    field: 'subRegion',
    sortable: true,
    sortField: 'subRegionCode',
    filterField: 'subregion',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'subregions',
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name', 'shortName'],
    columnSize: 200
};
const BUSINESS_UNIT: IGridColumn = {
    header: 'Business Unit',
    field: 'businessUnit',
    sortable: true,
    sortField: 'businessUnit',
    filterField: 'businessUnit',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'businessUnits',
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name'],
    columnSize: 200
};
const GROUP: IGridColumn = {
    header: 'Group',
    field: 'groupName',
    sortable: true,
    sortField: 'groupName',
    filterField: 'group',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    showUnderscore: false,
    columnSize: 100
};
const COUNTRY: IGridColumn = {
    header: 'Country',
    field: 'country',
    sortable: true,
    sortField: 'country',
    filterField: 'country',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'countryOptions',
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name'],
    columnSize: 165
};
const COMPANY: IGridColumn = {
    header: 'Company',
    field: 'company',
    sortable: true,
    sortField: 'companyCode',
    filterField: 'company',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'companyOptions',
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name'],
    columnSize: 250
};
const TRANSIT_LOCATION_TYPE: IGridColumn = {
    header: 'Transit Location Type',
    field: 'transitLocationType',
    sortable: true,
    sortField: 'transitLocationType',
    filterField: 'transitLocationType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const TRANSIT_LOCATION: IGridColumn = {
    header: 'Transit Location',
    field: 'transitLocation',
    sortable: true,
    sortField: 'transitLocation',
    filterField: 'airport',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['iata', 'name'],
    columnSize: 200
};
const OPERATION: IGridColumn = {
    header: 'Operation',
    field: 'operation',
    sortable: true,
    sortField: 'operationName',
    filterField: 'operation',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name'],
    columnSize: 200
};
const TERMINAL: IGridColumn = {
    header: 'Terminal',
    field: 'terminal',
    sortable: true,
    sortField: 'terminalName',
    filterField: 'terminal',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.OBJECT,
    labelComposition: ['code', 'name'],
    columnSize: 200
};
const TERMINAL_PASSENGER_TYPE: IGridColumn = {
    header: 'Terminal Passenger Type',
    field: 'terminalPassengerType',
    sortable: true,
    sortField: 'terminalPassengerType',
    filterField: 'terminalPassengerType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const BUSINESS_TYPE: IGridColumn = {
    header: 'Business Type',
    field: 'businessType',
    sortable: true,
    sortField: 'businessType',
    filterField: 'businessType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    showUnderscore: false,
    columnSize: 120
};
const LOCATION_TYPE: IGridColumn = {
    header: 'Location Type',
    field: 'locationType',
    sortable: true,
    sortField: 'locationType',
    filterField: 'locationType',
    filterType: FILTER_TYPE.MULTISELECT,
    type: FIELD_TYPE.STRING,
    filterOptions: 'locationTypeOptions',
    columnSize: 140
};
const SALES_TYPE: IGridColumn = {
    header: 'Sales Type',
    field: 'salesType',
    sortable: true,
    sortField: 'salesType',
    filterField: 'salesType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const CHANNEL: IGridColumn = {
    header: 'Channel',
    field: 'channel',
    sortable: true,
    sortField: 'channel',
    filterField: 'channel',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const SHOP_TYPE: IGridColumn = {
    header: 'Shop Type',
    field: 'shopType',
    sortable: true,
    sortField: 'shopType',
    filterField: 'shopType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const FINANCIAL_SEGMENT: IGridColumn = {
    header: 'Financial Segment',
    field: 'financialShopType',
    sortable: true,
    sortField: 'financialShopType',
    filterField: 'financialSegment',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const SERVICE_FORMAT: IGridColumn = {
    header: 'Service Format',
    field: 'serviceFormat',
    sortable: true,
    sortField: 'serviceFormat',
    filterField: 'serviceFormat',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const KITCHEN_CONCEPT: IGridColumn = {
    header: 'Kitchen Concept',
    field: 'kitchenConcept',
    sortable: true,
    sortField: 'kitchenConcept',
    filterField: 'kitchenConcept',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const SHOP_BRAND: IGridColumn = {
    header: 'Location Brand',
    field: 'locationBrand',
    sortable: true,
    sortField: 'locationBrand',
    filterField: 'locationBrand',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const SHOP_GRADE: IGridColumn = {
    header: 'Shop Grade',
    field: 'shopGrade',
    sortable: true,
    sortField: 'shopGrade',
    filterField: 'shopGrade',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const TAXATION_TYPE: IGridColumn = {
    header: 'Taxation Type',
    field: 'taxationType',
    sortable: true,
    sortField: 'taxationType',
    filterField: 'taxationType',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const WSRL1: IGridColumn = {
    header: 'WSRL1',
    field: 'wsrl1',
    sortable: true,
    sortField: 'wsrl1',
    filterField: 'wsrl1',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const WSRL2: IGridColumn = {
    header: 'WSRL2',
    field: 'wsrl2',
    sortable: true,
    sortField: 'wsrl2',
    filterField: 'wsrl2',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const WSRL3: IGridColumn = {
    header: 'WSRL3',
    field: 'wsrl3',
    sortable: true,
    sortField: 'wsrl3',
    filterField: 'wsrl3',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const OPERATION_GROUPING: IGridColumn = {
    header: 'Operations Grouping',
    field: 'operationsGrouping',
    sortable: true,
    sortField: 'operationsGrouping',
    filterField: 'operationsGrouping',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const LOCAL_STORE_CODE_FB: IGridColumn = {
    header: 'Local Store Code (F&B and NAM)',
    field: 'localStoreCodeFB',
    sortable: true,
    sortField: 'localStoreCodeFB',
    filterField: 'localStoreCodeFB',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const REPORTING_ACTIVE_STATUS: IGridColumn = {
    header: 'Reporting Active Status',
    field: 'reportingActiveStatus',
    sortable: true,
    sortField: 'reportingActiveStatus',
    filterField: 'reportingActiveStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'reportingActiveStatusOptions',
    type: FIELD_TYPE.STRING,
    columnSize: 200
};
const REQUEST_STATUS: IGridColumn = {
    header: 'Request Status',
    field: 'requestStatus',
    sortable: true,
    sortField: 'requestStatus',
    type: FIELD_TYPE.STRING,
    filterField: 'requestStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'requestStatusOptions',
    columnSize: 110
};
const COMPLETE_STATUS: IGridColumn = {
    header: 'Complete Status',
    field: 'shopStatus',
    type: FIELD_TYPE.STRING,
    sortable: true,
    sortField: 'shopStatus',
    filterField: 'completeStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'completeStatusOptions',
    columnSize: 100
};
const LAST_MODIFIED_DATE: IGridColumn = {
    header: 'Last Modified Date',
    field: 'lastModifiedDate',
    sortable: true,
    sortField: 'lastModifiedDate',
    filterField: 'lastModifiedDate',
    filterType: FILTER_TYPE.DATE_RANGE,
    type: FIELD_TYPE.DATE,
    columnSize: 170
};

const LAST_MODIFIED_BY: IGridColumn = {
    header: 'Last Modified By',
    field: 'lastModifiedBy',
    sortable: true,
    sortField: 'lastModifiedBy',
    filterField: 'lastModifiedBy',
    filterType: FILTER_TYPE.TEXT,
    type: FIELD_TYPE.STRING,
    columnSize: 140
};

const WAS_COPIED: IGridColumn = {
    header: 'Copy',
    field: 'wasCopied',
    sortable: true,
    sortField: 'wasCopied',
    filterField: 'wasCopied',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'wasCopiedOptions',
    type: FIELD_TYPE.STRING,
    columnSize: 140
};

export const LOCATION_MANAGEMENT_ALL_COLUMNS: IGridColumn[] = [
    CHECKBOX,
    BUTTONS,
    LOCATION_STATUS,
    GLOBAL_NAME,
    GLOBAL_SHOP_CODE,
    SAP_SITE_CODE, CFIN_SITE_CODE,
    LOCAL_NAME,
    LOCAL_SITE_CODE,
    REGION,
    SUBREGION,
    BUSINESS_UNIT,
    GROUP,
    COUNTRY,
    COMPANY,
    TRANSIT_LOCATION_TYPE,
    TRANSIT_LOCATION,
    OPERATION,
    TERMINAL,
    TERMINAL_PASSENGER_TYPE,
    BUSINESS_TYPE,
    LOCATION_TYPE,
    SALES_TYPE,
    CHANNEL,
    SHOP_TYPE,
    FINANCIAL_SEGMENT,
    SERVICE_FORMAT,
    KITCHEN_CONCEPT,
    SHOP_BRAND,
    SHOP_GRADE,
    TAXATION_TYPE,
    WSRL1,
    WSRL2,
    WSRL3,
    OPERATION_GROUPING,
    LOCAL_STORE_CODE_FB,
    REPORTING_ACTIVE_STATUS,
    REQUEST_STATUS,
    COMPLETE_STATUS,
    LAST_MODIFIED_DATE,
    LAST_MODIFIED_BY,
    WAS_COPIED
];