import { ReportFormSection } from "app/shared/models/form-section.model";
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import {
    ALL_LOCATIONS_BASE_FIELD,
    COMPANY_BASE_FIELD,
    COUNTRY_BASE_FIELD,
    END_MONTH_BASE_FIELD,
    FULL_HISTORICAL_BASE_FIELD,
    START_MONTH_BASE_FIELD,
    SUB_REGION_BASE_FIELD
} from 'app/core/features/self-service-reporting/constants/common-report-fields.constants';
import { shallowClone } from 'app/shared/services/lodash-utils/utils';

const PAX_HISTORICAL_REPORT_NAME = 'Full historical PAX data';

const ALL_LOCATIONS_FIELD: ReportConfigurationFormField = shallowClone(ALL_LOCATIONS_BASE_FIELD);

const SUB_REGION_FIELD: ReportConfigurationFormField = shallowClone(SUB_REGION_BASE_FIELD);

const COUNTRY_FIELD: ReportConfigurationFormField = shallowClone(COUNTRY_BASE_FIELD);

const COMPANY_FIELD: ReportConfigurationFormField = shallowClone(COMPANY_BASE_FIELD);

const FULL_HISTORICAL_FIELD: ReportConfigurationFormField = shallowClone(FULL_HISTORICAL_BASE_FIELD);

const START_DATE_FIELD: ReportConfigurationFormField = shallowClone(START_MONTH_BASE_FIELD);

const END_DATE_FIELD: ReportConfigurationFormField = shallowClone(END_MONTH_BASE_FIELD);

export const PAX_HISTORICAL_REPORT: ReportFormSection = {
    name: PAX_HISTORICAL_REPORT_NAME,
    fields: [
        ALL_LOCATIONS_FIELD,
        SUB_REGION_FIELD,
        COUNTRY_FIELD,
        COMPANY_FIELD,
        FULL_HISTORICAL_FIELD,
        START_DATE_FIELD,
        END_DATE_FIELD
    ]
};