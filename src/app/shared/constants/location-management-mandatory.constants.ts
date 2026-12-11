import { LOCATION_STATUS } from './location-management-form.constants';
import { DUFRY_GROUP } from './location-management-general.constants';

export const LOCATION_STATUSES_WITH_CLOSING_DATE_MANDATORY: string[] = [LOCATION_STATUS.CLOSED];

export const LOCATION_STATUSES_WITH_REOPENING_DATE_MANDATORY: string[] = [LOCATION_STATUS.OPEN];

export const GROUPS_WITH_BRANCH_MANDATORY: string[] = [DUFRY_GROUP];

export const GROUPS_WITH_BACK_OFFICE_MANDATORY: string[] = [DUFRY_GROUP];
