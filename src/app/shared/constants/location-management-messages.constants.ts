import { GENERAL_SHOP_TYPES, LOCATION_STATUS, LOCATION_TYPES, GENERAL_SALES_TYPES } from './location-management-form.constants';
import { ADMIN, ADMIN_NO_CONCEPT } from './shop-types.constants';

export const FIELDS_CORRECTLY_FILLED_IN = 'Please make sure all the required fields are correctly filled in.';

export const COMPANY_NOT_PRESENT = 'Selected company is not present in chosen country.';
export const SOMETHING_WENT_WRONG_MESSAGE = 'Something went wrong. Please try again later.';
export const VALIDATION_ERRORS_MESSAGE = 'Final validations did not pass. Please correct the highlighted errors.';
export const COUNTRY_HAS_NO_BRANCHES = 'Selected country has no branches associated.';
export const CFIN_CODE_NOT_ASSIGNED = `CFIN Code is not assigned yet. Don't forget to add the CFIN code in this LM as soon as you get it from Master Data Finance.`;
export const SAP_SITE_CODE_NOT_ASSIGNED = `SAP Site Code is not assigned yet. Don't forget to update the SAP Site Code once the code has been confirmed in SAP.`;
export const LOCAL_SITE_CODE_NOT_ASSIGNED = `Local Site Code is not assigned yet. Don't forget to update the Local Site Code once the code has been confirmed.`;

export const TOTAL_OPERATIONAL_SIZE_TOOLTIP =
    'Total Operational Size is added/ amended in the Location Management module.  You can view any variance between this value and the Total Location Size in the (variation section).  Locations with a variance will be marked with a ! warning besides the name.';

export const UNMAPPED_SPACE_FORMULA_TOOLTIP = 'Total Sq/m = Total FOH Sq/m + Total Back of House (BOH) + Unmapped Space (Sq/m)';

export const SIZE_WARNING_TOOLTIP = 'Total shop size is different from the Total Operational size.';

export const CHANGED_FROM_SIZE_MODULE = 'This can be changed only from Location Size module (based on permissions)';

export const NO_CHANGES_TO_BE_SAVED_TOOLTIP = 'No changes to be saved.';

export const PAX_SUMMARY_EXPORT_TOOLTIP = 'This will export the current PAX configuration including only the Main shops';

export const PAX_FULL_EXPORT_TOOLTIP = 'This will export the current PAX configuration including all the shops within the terminals';

export const EXCLUDED_LOCATIONS_DESCRIPTION =
    'Show excluded locations option allows you to exclude or include in the shop list, the locations having the following characteristics:';

export const INACTIVE_SHOPS_LOCATION_STATUS = `LOCATION STATUS: ${LOCATION_STATUS.CLOSED};`;
export const INACTIVE_SHOPS_LOCATION_TYPES = `LOCATION TYPE: ${[LOCATION_TYPES.WAREHOUSE, LOCATION_TYPES.NON_TRADING_AREA, LOCATION_TYPES.ADMIN_NO_CONCEPT].join('/')};`;
export const INACTIVE_SHOPS_SALES_TYPES = `SALES TYPE: ${[GENERAL_SALES_TYPES.WAREHOUSE, GENERAL_SALES_TYPES.WHOLESALE, ADMIN].join('/')};`;
export const INACTIVE_SHOPS_SHOP_TYPES = `SHOP TYPE:   ${[
    GENERAL_SHOP_TYPES.WAREHOUSE,
    GENERAL_SHOP_TYPES.NOT_APPLICABLE,
    GENERAL_SHOP_TYPES.STAFF,
    GENERAL_SHOP_TYPES.NON_PHYSICAL_SHOP,
    ADMIN_NO_CONCEPT
]
    .map(shopType => (shopType.split(' - ').length ? shopType.split(' - ')[0] : shopType))
    .join('/')};`;

export const EXCLUDED_LOCATIONS_ACTIVE_STATUS = `ACTIVE STATUS INACTIVE (No stock or no sales since 2017, except Planned shops);`;

export const INACTIVE_SHOPS_FILTERS = [
    INACTIVE_SHOPS_LOCATION_STATUS,
    INACTIVE_SHOPS_LOCATION_TYPES,
    INACTIVE_SHOPS_SALES_TYPES,
    INACTIVE_SHOPS_SHOP_TYPES,
    EXCLUDED_LOCATIONS_ACTIVE_STATUS
];

export const LOCATION_SIZE_FILTERED_VIEW_TOOLTIP =
    'Selecting this option, the application will export the shop size details for shops presented or selected below in the data grid (based on the filters enabled)';

export const LOCATION_SIZE_DETAILED_VIEW_TOOLTIP =
    'Selecting this option, the application will export the shop size details for all the shops on which you have access';
export const REPORTING_TABLE_INFO_MESSAGE = 'Please find here a list of reports that can be exported or scheduled';
export const REPORT_DOWNLOAD_SUCCESS_MESSAGE = '<span>Report download initiated successfully!</span><span>Redirecting to Downloadable Reports page in 5 seconds...</span>';
export const REPORT_DOWNLOAD_ERROR_MESSAGE = 'Oops! We encountered an issue. Please try again later.';

export const LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP =
    'Sorry, you do not have the necessary permissions to access this functionality. For further assistance, please contact your supervisor.';

export const SELECTION_INCLUDES_CAD_FILES_TOOLTIP =
    'Current selection includes CAD files. When it comes to printing, make sure to select PDF files only.';


export const DISCREPANCIES_DESCRIPTION =
    'Show Location Discrepancies option allows you to exclude from the shop list, the locations where no discrepancies are identified.';
