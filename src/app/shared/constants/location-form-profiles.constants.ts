import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationProfile } from 'app/shared/models/location-profile.model';
import { REQUEST_STATUS } from './location-management-general.constants';

export const LOCATION_NEW_PROFILE_ALL_USER_ROLES: ILocationProfile = {
    roles: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR, USER_ROLE_TYPES.LOCATION_MANAGER, USER_ROLE_TYPES.LOCATION_SUPERVISOR],
    locationStatuses: [undefined, REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL],
    disabledFields: ['cluster', 'division', 'operationsGrouping', 'reportingActiveStatus'],
    requiredFields: [
        'globalName',
        'localStoreName',
        'company',
        'group',
        'businessType',
        'country',
        'city',
        'cluster',
        'division',
        'isDistributionCenter',
        'salesType',
        'channel',
        'terminalPassengerType',
        'financialShopType',
        'hybridFlag',
        'hybridType',
        'hudsonConcept',
        'globalCode',
        'localSellingCurrency',
        'localReportingCurrency',
        'operation',
        'businessTypeLvl2',
        'airport',
        'terminal',
        'locationStatus',
        'locationStatusReason',
        'reopeningDate',
        'openingDate',
        'temporaryClosingDate'
    ]
};

export const LOCATION_CONRIBUTOR_MANAGER_EXISTING_PROFILE: ILocationProfile = {
    roles: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR, USER_ROLE_TYPES.LOCATION_MANAGER],
    locationStatuses: [REQUEST_STATUS.DRAFT, REQUEST_STATUS.SUBMITTED, REQUEST_STATUS.CHANGE_PENDING_APPROVAL],
    disabledFields: [
        'company',
        'country',
        'city',
        'cluster',
        'division',
        'supplyChainRegion',
        'locationType',
        'isDistributionCenter',
        'channel',
        'terminalPassengerType',
        'operation',
        'airport',
        'terminal',
        'operationsGrouping',
        'reportingActiveStatus'
    ],
    requiredFields: [
        'globalName',
        'localStoreName',
        'company',
        'group',
        'businessType',
        'country',
        'city',
        'cluster',
        'division',
        'isDistributionCenter',
        'salesType',
        'channel',
        'terminalPassengerType',
        'financialShopType',
        'hybridFlag',
        'hybridType',
        'hudsonConcept',
        'globalCode',
        'localSellingCurrency',
        'localReportingCurrency',
        'operation',
        'businessTypeLvl2',
        'airport',
        'terminal',
        'locationStatus',
        'locationStatusReason',
        'reopeningDate',
        'openingDate',
        'temporaryClosingDate'
    ]
};

export const LOCATION_SUPERVISOR_PROFILE: ILocationProfile = {
    roles: [USER_ROLE_TYPES.LOCATION_SUPERVISOR],
    locationStatuses: [REQUEST_STATUS.DRAFT, REQUEST_STATUS.SUBMITTED, REQUEST_STATUS.CHANGE_PENDING_APPROVAL],
    disabledFields: ['company', 'country', 'cluster', 'division'],
    requiredFields: [
        'globalName',
        'localStoreName',
        'company',
        'group',
        'businessType',
        'country',
        'city',
        'cluster',
        'division',
        'isDistributionCenter',
        'salesType',
        'channel',
        'terminalPassengerType',
        'financialShopType',
        'hybridFlag',
        'hybridType',
        'hudsonConcept',
        'globalCode',
        'localSellingCurrency',
        'localReportingCurrency',
        'operation',
        'businessTypeLvl2',
        'airport',
        'terminal',
        'locationStatus',
        'locationStatusReason',
        'reopeningDate',
        'openingDate',
        'temporaryClosingDate'
    ]
};

export const LOCATION_PROFILES: ILocationProfile[] = [
    LOCATION_SUPERVISOR_PROFILE,
    LOCATION_NEW_PROFILE_ALL_USER_ROLES,
    LOCATION_CONRIBUTOR_MANAGER_EXISTING_PROFILE
];