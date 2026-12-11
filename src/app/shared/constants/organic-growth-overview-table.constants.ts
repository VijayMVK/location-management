import {IGridColumn} from 'app/shared/models/grid-column.model';
import { FILTER_TYPE } from 'app/shared/enums/filter-type.enum';

const BASE_COLUMN: Partial<IGridColumn> = {
    sortable: true,
    reorderable: true,
    type: 'string',
    columnSize: 200
};

const createColumn = (overrides: Partial<IGridColumn>): IGridColumn => ({
    ...BASE_COLUMN,
    ...overrides
});

const SELECTION = createColumn({
    header: '',
    field: 'checkbox',
    columnSize: 45,
    filterType: FILTER_TYPE.CLEAR_CHECKBOX,
    type: 'checkbox',
    frozen: true,
    sortable: false,
    reorderable: false
});

const REVIEW = createColumn({
    header: '',
    field: 'review',
    type: 'review',
    columnSize: 40,
    frozen: true,
    sortable: false,
    reorderable: false
});

const BUTTONS = createColumn({
    header: '',
    field: 'buttons',
    type: 'buttons',
    columnSize: 80,
    frozen: true,
    sortable: false,
    reorderable: false
});

const GLOBAL_SHOP_NAME = createColumn({
    header: 'Global Shop Name',
    field: 'globalShopName',
    sortField: 'globalShopName',
    filterField: 'globalShopName',
    filterType: 'text',
    columnSize: 160,
    frozen: true,
    sortable: true,
    reorderable: false
});

const INCLUDED = createColumn({
    header: 'Included',
    type: 'boolean',
    field: 'isIncluded',
    sortField: 'isIncluded',
    filterField: 'exclusionOptions',
    filterType: 'multiselect',
    filterOptions: 'exclusionOptions',
    columnSize: 100
});

const OG_STATUS = createColumn({
    header: 'OG Status',
    field: 'ogStatus',
    sortField: 'ogStatus',
    filterField: 'ogStatuses',
    filterType: 'multiselect',
    columnSize: 100
});

const GLOBAL_SHOP_CODE = createColumn({
    header: 'Global Shop Code',
    field: 'globalShopCode',
    sortField: 'globalShopCode',
    filterField: 'globalShopCode',
    filterType: 'text',
    columnSize: 140
});

const OG_SCOPE = createColumn({
    header: 'OG Scope',
    field: 'isInScope',
    sortField: 'isInScope',
    filterField: 'ogScopes',
    filterType: 'multiselect',
    type: 'scope',
    filterOptions: 'ogScopes',
    columnSize: 140
});

const DATE_COLUMNS: IGridColumn[] = [
    createColumn({
        header: 'Opening Date',
        field: 'openingDate',
        filterField: 'openingDate',
        sortField: 'openingDate',
        filterType: 'dateRange',
        type: 'date',
        columnSize: 170,
        resizable: true
    }),
    createColumn({
        header: 'Closing Date',
        field: 'closingDate',
        filterField: 'closingDate',
        sortField: 'closingDate',
        filterType: 'dateRange',
        type: 'date',
        columnSize: 170,
        resizable: true
    }),
    createColumn({
        header: 'Temporary Closing Date',
        field: 'temporaryClosingDate',
        filterField: 'temporaryClosingDate',
        sortField: 'temporaryClosingDate',
        filterType: 'dateRange',
        type: 'date',
        columnSize: 170,
        resizable: true
    })
];

const LOCATION_STATUS = createColumn({
    header: 'Location Status',
    field: 'locationStatus',
    sortField: 'locationStatus',
    filterField: 'locationStatus',
    filterType: 'multiselect',
    filterOptions: 'locationStatusOptions'
});

const ADJUSTMENT_REASON_CODE = createColumn({
    header: 'Adjustment Reason Code',
    field: 'adjustmentReasonCode',
    sortField: 'adjustmentReasonCode',
    filterField: 'adjustmentReasonCode',
    filterOptions: 'adjustmentReasonCodes',
    filterType: 'multiselect'
});

const ADJUSTMENT_REASON_DESCRIPTION = createColumn({
    header: 'Adjustment Reason Description',
    field: 'adjustmentReasonDescription',
    sortField: 'adjustmentReasonDescription',
    filterField: 'adjustmentReasonDescription',
    filterOptions: 'adjustmentReasonDescriptions',
    filterType: 'multiselect'
});

const OG_COMMENTS = createColumn({
    header: 'OG Comments',
    field: 'ogComments',
    sortField: 'ogComments',
    filterField: 'ogComments',
    filterType: 'text'
});

const LOCAL_SITE_CODE = createColumn({
    header: 'Local Site Code',
    field: 'localShopCode',
    sortField: 'localShopCode',
    filterField: 'localSiteCode',
    filterType: 'text'
});

const CFIN_SITE_CODE = createColumn({
    header: 'CFIN Site Code',
    field: 'hfmCode',
    sortField: 'hfmCode',
    filterField: 'cfinSiteCode',
    filterType: 'text',
    showUnderscore: true
});

const OPERATION = createColumn({
    header: 'Operation',
    field: 'operation',
    sortField: 'operation',
    filterField: 'operation',
    filterType: 'text'
});

const TRANSIT_LOCATION_IATA = createColumn({
    header: 'Transit Location - IATA',
    field: 'airport',
    sortField: 'airport',
    filterField: 'transitLocation',
    filterType: 'text'
});

const TERMINAL = createColumn({
    header: 'Terminal',
    field: 'terminal',
    sortField: 'terminal',
    filterField: 'terminal',
    filterType: 'text'
});

const REGION = createColumn({
    header: 'Region',
    field: 'region',
    sortField: 'region',
    filterField: 'region',
    filterType: 'text',
    resizable: true
});

const SUBREGION = createColumn({
    header: 'Sub Region',
    field: 'subRegion',
    sortField: 'subRegion',
    filterField: 'subRegion',
    filterType: 'text',
    resizable: true
});

const COUNTRY = createColumn({
    header: 'Country',
    field: 'country',
    sortField: 'country',
    filterField: 'country',
    filterType: 'text',
    columnSize: 165
});

const COMPANY = createColumn({
    header: 'Company',
    field: 'company',
    sortField: 'company',
    filterField: 'company',
    filterType: 'text',
    columnSize: 250
});

const CHANNEL = createColumn({
    header: 'Channel',
    field: 'channel',
    sortField: 'channel',
    filterField: 'channel',
    filterType: 'text',
    resizable: true
});

const SHOP_TYPE = createColumn({
    header: 'Shop Type',
    field: 'shopType',
    sortField: 'shopType',
    filterField: 'shopType',
    filterType: 'text',
    resizable: true
});

const FINANCIAL_SEGMENT = createColumn({
    header: 'Financial Segment',
    field: 'financialSegment',
    sortField: 'financialSegment',
    filterField: 'financialSegment',
    filterType: 'text',
    resizable: true
});

const LAST_UPDATED_ON = createColumn({
    header: 'Last Updated On',
    field: 'lastModifiedDate',
    sortField: 'lastModifiedDate',
    filterField: 'lastModifiedDate',
    filterType: 'dateRange',
    type: 'date',
    columnSize: 170
});

const LAST_UPDATED_BY = createColumn({
    header: 'Last Updated By',
    field: 'lastModifiedBy',
    sortField: 'lastModifiedBy',
    filterField: 'lastModifiedBy',
    filterType: 'text'
});

export const ORGANIC_GROWTH_ALL_COLUMNS: IGridColumn[] = [
    SELECTION,
    REVIEW,
    BUTTONS,
    GLOBAL_SHOP_NAME,
    INCLUDED,
    OG_STATUS,
    GLOBAL_SHOP_CODE,
    OG_SCOPE,
    ADJUSTMENT_REASON_CODE,
    ADJUSTMENT_REASON_DESCRIPTION,
    OG_COMMENTS,
    LOCAL_SITE_CODE,
    CFIN_SITE_CODE,
    REGION,
    SUBREGION,
    COUNTRY,
    COMPANY,
    OPERATION,
    TRANSIT_LOCATION_IATA,
    TERMINAL,
    LOCATION_STATUS,
    ...DATE_COLUMNS,
    CHANNEL,
    SHOP_TYPE,
    FINANCIAL_SEGMENT,
    LAST_UPDATED_ON,
    LAST_UPDATED_BY
];
