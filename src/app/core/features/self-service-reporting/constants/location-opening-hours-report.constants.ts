import { ReportFormSection } from 'app/shared/models/form-section.model';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import {
    COMPANY_BASE_FIELD,
    COUNTRY_BASE_FIELD,
    SUB_REGION_BASE_FIELD
} from 'app/core/features/self-service-reporting/constants/common-report-fields.constants';
import { shallowClone } from 'app/shared/services/lodash-utils/utils';

const LOCATION_OPENING_HOUR_REPORT_NAME = 'Shop Working Hours';

const SUB_REGION_FIELD: ReportConfigurationFormField = shallowClone(SUB_REGION_BASE_FIELD);

const COUNTRY_FIELD: ReportConfigurationFormField = shallowClone(COUNTRY_BASE_FIELD);

const COMPANY_FIELD: ReportConfigurationFormField = shallowClone(COMPANY_BASE_FIELD);

export const LOCATION_OPENING_HOUR_REPORT: ReportFormSection = {
    name: LOCATION_OPENING_HOUR_REPORT_NAME,
    fields: [
        SUB_REGION_FIELD,
        COUNTRY_FIELD,
        COMPANY_FIELD
    ]
};