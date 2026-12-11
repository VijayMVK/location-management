import {IGridColumn} from 'app/shared/models/grid-column.model';

const GLOBAL_NAME: IGridColumn = {
    header: 'Global Name',
    field: 'globalName',
    type: 'string'
};
const GLOBAL_SHOP_CODE: IGridColumn = {
    header: 'Global Shop Code',
    field: 'globalCode',
    type: 'string'
};
const LOCAL_SITE_CODE: IGridColumn = {
    header: 'Local Site Code',
    field: 'localShopCode',
    type: 'string',
    showUnderscore: true,
};
const CLUSTER: IGridColumn = {
    header: 'Cluster',
    field: 'cluster',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name']
};
const DIVISION: IGridColumn = {
    header: 'Division',
    field: 'division',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name']
};
const COUNTRY: IGridColumn = {
    header: 'Country',
    field: 'country',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name']
};

export const COMPANY_MANAGEMENT_OVERVIEW_LOCATIONS_DIALOG_COLUMNS: IGridColumn[] = [
    GLOBAL_NAME,
    GLOBAL_SHOP_CODE,
    LOCAL_SITE_CODE,
    CLUSTER,
    DIVISION,
    COUNTRY
];