import { ReportFormSection } from 'app/shared/models/form-section.model';
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import {
    ALL_LOCATIONS_BASE_FIELD,
    COMPANY_BASE_FIELD,
    COUNTRY_BASE_FIELD,
    OPERATION_BASE_FIELD,
    SINGLE_MONTH_BASE_FIELD,
    SUB_REGION_BASE_FIELD
} from 'app/core/features/self-service-reporting/constants/common-report-fields.constants';
import { shallowClone } from 'app/shared/services/lodash-utils/utils';

export const OG_MONTHLY_DIFFERENCES_REPORT_NAME = 'OG monthly differences report';

const ALL_LOCATIONS_FIELD: ReportConfigurationFormField = shallowClone(ALL_LOCATIONS_BASE_FIELD);

const SUB_REGION_FIELD: ReportConfigurationFormField = shallowClone(SUB_REGION_BASE_FIELD);

const COUNTRY_FIELD: ReportConfigurationFormField = shallowClone(COUNTRY_BASE_FIELD);

const COMPANY_FIELD: ReportConfigurationFormField = shallowClone(COMPANY_BASE_FIELD);

const OPERATION_FIELD: ReportConfigurationFormField = shallowClone(OPERATION_BASE_FIELD);

const MONTH_FIELD: ReportConfigurationFormField = shallowClone(SINGLE_MONTH_BASE_FIELD, {
    maxField: 'ogMaxDate',
    minField: 'ogMinDate'
});

export const OG_MONTHLY_DIFFERENCES_REPORT: ReportFormSection = {
    name: OG_MONTHLY_DIFFERENCES_REPORT_NAME,
    fields: [
        ALL_LOCATIONS_FIELD,
        SUB_REGION_FIELD,
        COUNTRY_FIELD,
        COMPANY_FIELD,
        OPERATION_FIELD,
        MONTH_FIELD
    ]
};
