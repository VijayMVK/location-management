import { ReportFormSection } from "app/shared/models/form-section.model";
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import {
    COMPANY_BASE_FIELD,
    COUNTRY_BASE_FIELD,
    SUB_REGION_BASE_FIELD
} from 'app/core/features/self-service-reporting/constants/common-report-fields.constants';
import { shallowClone } from 'app/shared/services/lodash-utils/utils';

const MISSING_PAX_CONFIGURATION_REPORT_NAME = 'Missing PAX configuration assigned';

const MISSING_PAX_SUB_REGION_FIELD: ReportConfigurationFormField = shallowClone(SUB_REGION_BASE_FIELD);

const MISSING_PAX_COUNTRY_FIELD: ReportConfigurationFormField = shallowClone(COUNTRY_BASE_FIELD);

const MISSING_PAX_COMPANY_FIELD: ReportConfigurationFormField = shallowClone(COMPANY_BASE_FIELD);

export const MISSING_PAX_CONFIGURATION_REPORT: ReportFormSection = {
    name: MISSING_PAX_CONFIGURATION_REPORT_NAME,
    fields: [
        MISSING_PAX_SUB_REGION_FIELD,
        MISSING_PAX_COUNTRY_FIELD,
        MISSING_PAX_COMPANY_FIELD
    ]
};