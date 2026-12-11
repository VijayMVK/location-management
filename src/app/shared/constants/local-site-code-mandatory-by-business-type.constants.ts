import { IMandatoryByBusinessType } from "app/shared/models/mandatory-by-business-type.model";
import { LOCATION_ACTIONS, REQUEST_STATUS } from "app/shared/constants/location-management-general.constants";
import { getSubmittedRetail, getSubmittedFb, getSubmittedHybrid } from "./mandatory-by-business-type-compute-submitted.constants";

const LOCAL_SITE_CODE_SAVE_AS_DRAFT_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_SUBMITTED_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_AS_DRAFT_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_SUBMITTED_NEW_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_AS_DRAFT_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const LOCAL_SITE_CODE_SAVE_SUBMITTED_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const LOCAL_SITE_CODE_SAVE_AS_DRAFT_SUBMITTED: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.SUBMITTED,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: getSubmittedRetail(LOCAL_SITE_CODE_SAVE_AS_DRAFT_DRAFT, LOCAL_SITE_CODE_SAVE_SUBMITTED_DRAFT, LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_DRAFT),
    fb: getSubmittedFb(LOCAL_SITE_CODE_SAVE_AS_DRAFT_DRAFT, LOCAL_SITE_CODE_SAVE_SUBMITTED_DRAFT, LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_DRAFT),
    hybrid:  getSubmittedHybrid(LOCAL_SITE_CODE_SAVE_AS_DRAFT_DRAFT, LOCAL_SITE_CODE_SAVE_SUBMITTED_DRAFT, LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_DRAFT)
};

export const LOCAL_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE: IMandatoryByBusinessType[] = [
    LOCAL_SITE_CODE_SAVE_AS_DRAFT_UNDEFINED,
    LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_UNDEFINED,
    LOCAL_SITE_CODE_SAVE_SUBMITTED_UNDEFINED,
    LOCAL_SITE_CODE_SAVE_AS_DRAFT_NEW,
    LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_NEW,
    LOCAL_SITE_CODE_SAVE_SUBMITTED_NEW_PENDING_APPROVAL,
    LOCAL_SITE_CODE_SAVE_AS_DRAFT_DRAFT,
    LOCAL_SITE_CODE_SAVE_SUBMITTED_DRAFT,
    LOCAL_SITE_CODE_SAVE_PENDING_APPROVAL_DRAFT,
    LOCAL_SITE_CODE_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL,
    LOCAL_SITE_CODE_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL,
    LOCAL_SITE_CODE_SAVE_AS_DRAFT_SUBMITTED
];