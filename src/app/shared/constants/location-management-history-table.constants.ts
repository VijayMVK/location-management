import {IGridColumn} from 'app/shared/models/grid-column.model';

export const HISTORY_EXPANDABLE_FIELDS: string[] = ['categories', 'localShopPosIds', 'workingDays', 'multiBrand', 'fbMultiBrand'];
export const HISTORY_DYNAMIC_FIELDS: string[] = [
    'locationStatus',
    'totalCommercialSpace',
    'totalCommercialSpaceSqf',
];

export const HISTORY_STANDARD_COLUMNS: IGridColumn[] = [
    {
        header: 'History',
        field: 'history',
        type: 'expandable',
        sortable: true,
        sortField: 'history',
        resizable: true
    },
    {
        header: 'Updated Date',
        field: 'updatedDate',
        type: 'datetime',
        sortable: true,
        sortField: 'updatedDate',
        resizable: true
    },
    {
        header: 'Updated By',
        field: 'updatedBy',
        sortable: true,
        sortField: 'updatedBy',
        type: 'user',
        resizable: true
    }
];

export const HISTORY_WORKING_DAYS_COLUMNS: IGridColumn[] = [
    {
        header: 'Working Day',
        field: 'workingDay',
        type: 'day',
        sortable: true,
        sortField: 'workingDay',
        resizable: true
    },
    {
        header: 'Opening Hour',
        field: 'openingHour',
        type: 'time',
        sortable: true,
        sortField: 'openingHour',
        resizable: true
    },
    {
        header: 'Closing Hour',
        field: 'closingHour',
        type: 'time',
        sortable: true,
        sortField: 'closingHour',
        resizable: true
    }
];

export const HISTORY_LOCAL_SHOP_POS_ID_COLUMNS: IGridColumn[] = [
    {
        header: 'Local Shop Pos Ids',
        field: 'localShopPosIds',
        type: 'multiple-lines',
        sortable: false,
        resizable: true
    }
];

export const HISTORY_CATEGORIES_COLUMNS: IGridColumn[] = [
    {
        header: 'Categories',
        field: 'categories',
        type: 'multiple-lines',
        labelToDisplay: 'label',
        sortable: false,
        resizable: true
    }
];

export const HISTORY_MULTIBRAND_COLUMNS: IGridColumn[] = [
    {
        header: 'Brands',
        field: 'multiBrand',
        type: 'multiple-lines',
        labelToDisplay: 'label',
        sortable: false,
        resizable: true,
        reorderable: true
    }
];

export const HISTORY_FB_MULTIBRAND_COLUMNS: IGridColumn[] = [
    {
        header: 'Brands',
        field: 'fbMultiBrand',
        type: 'multiple-lines',
        labelToDisplay: 'label',
        sortable: false,
        resizable: true,
        reorderable: true
    }
];

export const HISTORY_REASON_COLUMNS: IGridColumn = {
    header: 'Reason',
    field: 'reason',
    sortable: true,
    sortField: 'reason',
    resizable: true
};

export const TOTAL_OPERATIONAL_SPACE_COLUMNS: IGridColumn = {
    header: 'Effective Date',
    field: 'effectiveDate',
    type: 'date',
    sortable: true,
    sortField: 'effectiveDate',
    resizable: true
}