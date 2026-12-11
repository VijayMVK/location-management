import { IMandatoryByBusinessType } from "app/shared/models/mandatory-by-business-type.model";
import { LOCATION_ACTIONS, REQUEST_STATUS } from "app/shared/constants/location-management-general.constants";
import { getSubmittedRetail, getSubmittedFb, getSubmittedHybrid } from "./mandatory-by-business-type-compute-submitted.constants";

const KITCHEN_CONCEPT_SAVE_AS_DRAFT_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: false,
    fb: false,
    hybrid: false
};

const KITCHEN_CONCEPT_SAVE_SUBMITTED_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_AS_DRAFT_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_SUBMITTED_NEW_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_AS_DRAFT_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const KITCHEN_CONCEPT_SAVE_SUBMITTED_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: false,
    fb: true,
    hybrid: true
};

const KITCHEN_CONCEPT_SAVE_AS_DRAFT_SUBMITTED: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.SUBMITTED,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: getSubmittedRetail(KITCHEN_CONCEPT_SAVE_AS_DRAFT_DRAFT, KITCHEN_CONCEPT_SAVE_SUBMITTED_DRAFT, KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_DRAFT),
    fb: getSubmittedFb(KITCHEN_CONCEPT_SAVE_AS_DRAFT_DRAFT, KITCHEN_CONCEPT_SAVE_SUBMITTED_DRAFT, KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_DRAFT),
    hybrid:  getSubmittedHybrid(KITCHEN_CONCEPT_SAVE_AS_DRAFT_DRAFT, KITCHEN_CONCEPT_SAVE_SUBMITTED_DRAFT, KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_DRAFT)
};

export const KITCHEN_CONCEPT_MANDATORY_BY_BUSINESS_TYPE: IMandatoryByBusinessType[] = [
    KITCHEN_CONCEPT_SAVE_AS_DRAFT_UNDEFINED,
    KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_UNDEFINED,
    KITCHEN_CONCEPT_SAVE_SUBMITTED_UNDEFINED,
    KITCHEN_CONCEPT_SAVE_AS_DRAFT_NEW,
    KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_NEW,
    KITCHEN_CONCEPT_SAVE_SUBMITTED_NEW_PENDING_APPROVAL,
    KITCHEN_CONCEPT_SAVE_AS_DRAFT_DRAFT,
    KITCHEN_CONCEPT_SAVE_SUBMITTED_DRAFT,
    KITCHEN_CONCEPT_SAVE_PENDING_APPROVAL_DRAFT,
    KITCHEN_CONCEPT_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL,
    KITCHEN_CONCEPT_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL,
    KITCHEN_CONCEPT_SAVE_AS_DRAFT_SUBMITTED
];