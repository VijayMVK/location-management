import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

const BUTTONS: IGridColumn = {
    header: '',
    field: 'buttons',
    type: 'buttons',
    columnSize: 80,
    frozen: true
};

const LOYALTY_PARTICIPATION: IGridColumn = {
    header: 'Loyalty Participation',
    field: 'loyaltyParticipation',
    type: 'string',
    columnSize: 160,
    frozen: true,
    filterField: 'loyaltyParticipation',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'loyaltyParticipationOptions',
    sortable: true,
    sortField: 'loyaltyParticipation'
};

const LOCATION_STATUS: IGridColumn = {
    header: 'Location Status',
    field: 'locationStatus',
    type: 'string',
    columnSize: 125,
    frozen: true,
    filterField: 'locationStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'locationStatusOptions',
    sortable: true,
    sortField: 'locationStatus',
};
const GLOBAL_CODE: IGridColumn = {
    header: 'Global Code',
    field: 'globalCode',
    type: 'string',
    columnSize: 125,
    frozen: true,
    filterField: 'globalCode',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'globalCode'
};
const STORE_NAME: IGridColumn = {
    header: 'Store Name',
    field: 'storeName',
    type: 'string',
    columnSize: 175,
    frozen: true,
    filterField: 'storeName',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'storeName'
};
const LOCAL_CODE: IGridColumn = {
    header: 'Local Code',
    field: 'localCode',
    type: 'string',
    columnSize: 125,
    filterField: 'localCode',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'localCode',
    reorderable: true
};
const BRAND_TYPE: IGridColumn = {
    header: 'Brand Type',
    field: 'brandType',
    type: 'string',
    columnSize: 150,
    filterField: 'brandType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'brandTypeOptions',
    sortable: true,
    sortField: 'brandType',
    reorderable: true
};
const BRANDS: IGridColumn = {
    header: 'Brands',
    field: 'brands',
    type: 'brandsDialog',
    columnSize: 50,
    reorderable: true
};
const COUNTRY: IGridColumn = {
    header: 'Country',
    field: 'country',
    type: 'string',
    columnSize: 125,
    filterField: 'country',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'country',
    reorderable: true
};
const LOCATION_TYPE: IGridColumn = {
    header: 'Location Type',
    field: 'locationType',
    type: 'string',
    columnSize: 125,
    filterField: 'locationType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'transitLocationTypeOptions',
    sortable: true,
    sortField: 'locationType',
    reorderable: true
};
const TRANSIT_LOCATION_CODE: IGridColumn = {
    header: 'Transit Location Code',
    field: 'transitLocationCode',
    type: 'string',
    columnSize: 125,
    filterField: 'transitLocationCode',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'transitLocationCode',
    reorderable: true
};
const TRANSIT_LOCATION_NAME: IGridColumn = {
    header: 'Transit Location Name',
    field: 'transitLocationName',
    type: 'string',
    columnSize: 125,
    filterField: 'transitLocationName',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'transitLocationName',
    reorderable: true
};
const TERMINAL_CODE: IGridColumn = {
    header: 'Terminal Code',
    field: 'terminalCode',
    type: 'string',
    columnSize: 125,
    filterField: 'terminalCode',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'terminalCode',
    reorderable: true
};
const TERMINAL_TYPE: IGridColumn = {
    header: 'Terminal Type',
    field: 'terminalType',
    type: 'multiselect',
    columnSize: 125,
    filterField: 'terminalType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'terminalTypeOptions',
    sortable: true,
    sortField: 'terminalType',
    reorderable: true
};
const CONCOURSE: IGridColumn = {
    header: 'Concourse',
    field: 'concourse',
    type: 'string',
    columnSize: 125,
    filterField: 'concourse',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'concourse',
    reorderable: true
};
const GATE: IGridColumn = {
    header: 'Gate',
    field: 'gate',
    type: 'string',
    columnSize: 125,
    filterField: 'gate',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'gate',
    reorderable: true
};
const SECURITY: IGridColumn = {
    header: 'Security',
    field: 'security',
    type: 'string',
    columnSize: 125,
    filterField: 'security',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'security',
    reorderable: true
};
const PARTNER_PROGRAMS_COUNT: IGridColumn = {
    header: 'Participating Partner Program(s)',
    field: 'partnerProgramsCount',
    type: 'partnerProgramsDialog',
    columnSize: 125,
    reorderable: true
};
const SERVICE_TYPE: IGridColumn = {
    header: 'Service Type',
    field: 'serviceType',
    type: 'multiselect',
    columnSize: 125,
    filterField: 'serviceType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'serviceTypeOptions',
    sortable: true,
    sortField: 'serviceType',
    reorderable: true
};
const CUISINE_TYPE: IGridColumn = {
    header: 'Cuisine Type',
    field: 'cuisineType',
    type: 'multiselect',
    columnSize: 125,
    filterField: 'cuisineType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'cuisineTypeOptions',
    sortable: true,
    sortField: 'cuisineType',
    reorderable: true
};
const DIETARY_TYPE: IGridColumn = {
    header: 'Dietary Type',
    field: 'dietaryType',
    type: 'multiselect',
    columnSize: 125,
    filterField: 'dietaryType',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'dietaryTypeOptions',
    sortable: true,
    sortField: 'dietaryType',
    reorderable: true
};
const GPS: IGridColumn = {
    header: 'GPS',
    field: 'gps',
    type: 'string',
    columnSize: 125,
    filterField: 'gps',
    filterType: FILTER_TYPE.TEXT,
    reorderable: true
};
const MENU_URL: IGridColumn = {
    header: 'Menu URL',
    field: 'menuUrl',
    type: 'hyperlink',
    columnSize: 125,
    filterField: 'menuUrl',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'menuUrl',
    reorderable: true
};
const PRE_ORDER: IGridColumn = {
    header: 'Pre-Order',
    field: 'preOrder',
    type: 'boolean',
    columnSize: 125,
    filterField: 'preOrder',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'preOrderOptions',
    sortable: true,
    sortField: 'preOrder',
    reorderable: true
};

const PRE_ORDER_URL: IGridColumn = {
    header: 'Pre-Order URL',
    field: 'preorderUrl',
    type: 'hyperlink',
    columnSize: 125,
    frozen: false,
    filterField: 'preorderUrl',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'preorderUrl',
    reorderable: true
};
const OPEN_TABLE_ID: IGridColumn = {
    header: 'Open Table ID',
    field: 'openTableId',
    type: 'string',
    columnSize: 125,
    filterField: 'openTableId',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'openTableId',
    reorderable: true
};
const GOOGLE_MAPS: IGridColumn = {
    header: 'Google Maps',
    field: 'googleMaps',
    type: 'hyperlink',
    columnSize: 125,
    filterField: 'googleMaps',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'googleMaps',
    reorderable: true
};
const APPLE_MAPS: IGridColumn = {
    header: 'Apple Maps',
    field: 'appleMaps',
    type: 'hyperlink',
    columnSize: 125,
    filterField: 'appleMaps',
    filterType: FILTER_TYPE.TEXT,
    sortable: true,
    sortField: 'appleMaps',
    reorderable: true
};
const INSERT_DATE_CLUB_AVOLTA: IGridColumn = {
    header: 'Insert Date Club Avolta',
    field: 'insertDateClubAvolta',
    type: 'date',
    columnSize: 125,
    filterField: 'insertDateClubAvolta',
    filterType: FILTER_TYPE.DATE_RANGE,
    sortable: true,
    sortField: 'insertDateClubAvolta',
    reorderable: true
};
const ACTIVE_STATUS: IGridColumn = {
    header: 'Active Status',
    field: 'activeStatus',
    type: 'multiselect',
    columnSize: 125,
    filterField: 'activeStatus',
    filterType: FILTER_TYPE.MULTISELECT,
    filterOptions: 'activeStatusOptions',
    sortable: true,
    sortField: 'activeStatus',
    reorderable: true
};

export const LOYALTY_ALL_COLUMNS: IGridColumn[] = [
    BUTTONS,
    LOYALTY_PARTICIPATION,
    LOCATION_STATUS,
    GLOBAL_CODE,
    STORE_NAME,
    LOCAL_CODE,
    BRAND_TYPE,
    BRANDS,
    COUNTRY,
    LOCATION_TYPE,
    TRANSIT_LOCATION_CODE,
    TRANSIT_LOCATION_NAME,
    TERMINAL_CODE,
    TERMINAL_TYPE,
    CONCOURSE,
    GATE,
    SECURITY,
    PARTNER_PROGRAMS_COUNT,
    SERVICE_TYPE,
    CUISINE_TYPE,
    DIETARY_TYPE,
    GPS,
    MENU_URL,
    PRE_ORDER,
    PRE_ORDER_URL,
    OPEN_TABLE_ID,
    GOOGLE_MAPS,
    APPLE_MAPS,
    INSERT_DATE_CLUB_AVOLTA,
    ACTIVE_STATUS
];