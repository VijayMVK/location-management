import {
    CLOSED,
    EVENT_SHOP,
    NOT_APPLICABLE_DROPDOWN_OPTION,
    OPEN,
    PLANNED,
    SEASONAL,
    TEMPORARY_CLOSED
} from './location-statuses.constants';
import {
    CORE_MAIN,
    CORE_BUSINESS,
    CORE_SECONDARY,
    CRUISE_FERRY,
    EXPRESS,
    FOOD_AND_BEVERAGE,
    HUDSON,
    NON_PHYSICAL_SHOP,
    OTHERS,
    POP_UP_BUY_BYE,
    RESTAURANT,
    SPECIALITY,
    STAFF,
    WAREHOUSE_SHOP_TYPE,
    HYBRID,
    OIL_BUSINESS,
    STELLAR,
    KITCHEN_SHOP_TYPE
} from './shop-types.constants';
import { NOT_APPLICABLE } from './location-management-general.constants';

export const GENERAL_SALES_TYPES = {
    RETAIL: 'Retail and F&B',
    WHOLESALE: 'Wholesale',
    RETAIL_AND_WHOLESALE: 'Retail & Wholesale',
    WAREHOUSE: 'Warehouse',
    NOT_APPLICABLE,
    ADMIN: 'Admin'
};

export const LOCATION_TYPES = {
    TRADING_AREA: 'Trading area',
    WAREHOUSE: 'Warehouse',
    NON_TRADING_AREA: 'Non Trading Area',
    ADMIN_NO_CONCEPT: 'Admin',
    KITCHEN: 'Kitchen'
};

export const GENERAL_CHANNELS = {
    WAREHOUSE: 'Warehouse'
};

export const GENERAL_SHOP_TYPES = {
    CORE_MAIN,
    CORE_BUSINESS,
    CORE_SECONDARY,
    EXPRESS,
    HUDSON,
    SPECIALITY,
    FOOD_AND_BEVERAGE,
    CRUISE_FERRY,
    STAFF,
    RESTAURANT,
    POP_UP_BUY_BYE,
    WAREHOUSE: WAREHOUSE_SHOP_TYPE,
    OTHERS,
    NON_PHYSICAL_SHOP,
    NOT_APPLICABLE,
    HYBRID,
    STELLAR,
    OIL_BUSINESS,
    KITCHEN: KITCHEN_SHOP_TYPE
};

export const LOCATION_BRANDS = {
    AVOLTA_BRAND: 'Avolta Retail Brand',
    AVOLTA_FB_BRAND: 'Avolta F&B Brand',
    EXTERNAL_RETAIL_MONOBRAND: 'External Retail Monobrand',
    EXTERNAL_FB_MONOBRAND: 'External F&B Monobrand',
    EXTERNAL_RETAIL_MULTIBRAND: 'External Retail Multibrand',
    EXTERNAL_FB_MULTIBRAND: 'External F&B Multibrand',
    NOT_APPLICABLE
};

export const LOCATION_STATUS = {
    OPEN,
    CLOSED,
    TEMPORARY_CLOSED,
    PLANNED,
    EVENT_SHOP,
    SEASONAL,
    NOT_APPLICABLE_DROPDOWN_OPTION
};

export const BUSINESS_TYPE = {
    FB: 'F&B',
    RETAIL: 'Retail',
    HYBRID: 'Hybrid'
};

export const TAXATION_TYPE = {
    DUTY_PAID: 'Duty Paid',
    DUTY_FREE: 'Duty Free',
    NOT_APPLICABLE: 'Not Applicable'
};
