import { IMandatoryByBusinessType } from "app/shared/models/mandatory-by-business-type.model";
import { LOCATION_ACTIONS, REQUEST_STATUS } from "app/shared/constants/location-management-general.constants";
import { getSubmittedRetail, getSubmittedFb, getSubmittedHybrid } from "./mandatory-by-business-type-compute-submitted.constants";

const TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_NEW_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: true,
    hybrid: true
};

const TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_SUBMITTED: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.SUBMITTED,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: getSubmittedRetail(TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_DRAFT),
    fb: getSubmittedFb(TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_DRAFT),
    hybrid:  getSubmittedHybrid(TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_DRAFT, TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_DRAFT)
};

export const TOTAL_OPERATIONAL_SPACE_MANDATORY_BY_BUSINESS_TYPE: IMandatoryByBusinessType[] = [
    TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_UNDEFINED,
    TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_UNDEFINED,
    TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_UNDEFINED,
    TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_NEW,
    TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_NEW,
    TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_NEW_PENDING_APPROVAL,
    TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_DRAFT,
    TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_DRAFT,
    TOTAL_OPERATIONAL_SPACE_SAVE_PENDING_APPROVAL_DRAFT,
    TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL,
    TOTAL_OPERATIONAL_SPACE_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL,
    TOTAL_OPERATIONAL_SPACE_SAVE_AS_DRAFT_SUBMITTED
];