import { ReportFormSection } from "app/shared/models/form-section.model";
import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';
import {
    COMPANY_BASE_FIELD,
    COUNTRY_BASE_FIELD,
    END_DATE_BASE_FIELD,
    START_DATE_BASE_FIELD,
    SUB_REGION_BASE_FIELD
} from 'app/core/features/self-service-reporting/constants/common-report-fields.constants';
import { shallowClone } from 'app/shared/services/lodash-utils/utils';

const COMPANY_HISTORICAL_REPORT_NAME = 'Company historical changes';

const SUB_REGION_FIELD: ReportConfigurationFormField = shallowClone(SUB_REGION_BASE_FIELD);

const COUNTRY_FIELD: ReportConfigurationFormField = shallowClone(COUNTRY_BASE_FIELD);

const COMPANY_FIELD: ReportConfigurationFormField = shallowClone(COMPANY_BASE_FIELD);

const START_DATE_FIELD: ReportConfigurationFormField = shallowClone(START_DATE_BASE_FIELD);

const END_DATE_FIELD: ReportConfigurationFormField = shallowClone(END_DATE_BASE_FIELD);


export const COMPANY_HISTORICAL_REPORT: ReportFormSection = {
    name: COMPANY_HISTORICAL_REPORT_NAME,
    fields: [
        SUB_REGION_FIELD,
        COUNTRY_FIELD,
        COMPANY_FIELD,
        START_DATE_FIELD,
        END_DATE_FIELD
    ]
};