import { ReportFormSection } from 'app/shared/models/form-section.model';
import { LOCATION_HISTORICAL_REPORT } from './location-historical-report.constants';
import { LOCATION_OPENING_HOUR_REPORT } from './location-opening-hours-report.constants';
import { COMPANY_HISTORICAL_REPORT } from './company-historical-report.constants';
import { PAX_HISTORICAL_REPORT } from './pax-historical-report.constants';
import { SHOP_SIZE_CHANGES_REPORT } from './shop-size-changes-report.constants';
import { SHOP_SIZE_DISCREPANCY_REPORT } from './shop-size-discrepancy-report.constants';
import { ORGANIC_GROWTH_DISCREPANCY_REPORT } from './organic-growth-discrepancy-report.constants';
import { OG_MONTHLY_DIFFERENCES_REPORT } from './og-monthly-differences-report.constants';
import { MISSING_PAX_CONFIGURATION_REPORT } from './pax-missing-configuration-report.constants';


export const REPORT_CONFIGURATION_FORM_SECTIONS: ReportFormSection[] = [
    LOCATION_HISTORICAL_REPORT,
    LOCATION_OPENING_HOUR_REPORT,
    COMPANY_HISTORICAL_REPORT,
    PAX_HISTORICAL_REPORT,
    SHOP_SIZE_CHANGES_REPORT,
    SHOP_SIZE_DISCREPANCY_REPORT,
    ORGANIC_GROWTH_DISCREPANCY_REPORT,
    OG_MONTHLY_DIFFERENCES_REPORT,
    MISSING_PAX_CONFIGURATION_REPORT,
];
