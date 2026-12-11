import { IMandatoryByBusinessType } from "app/shared/models/mandatory-by-business-type.model";
import { LOCATION_ACTIONS, REQUEST_STATUS } from "app/shared/constants/location-management-general.constants";
import { getSubmittedRetail, getSubmittedFb, getSubmittedHybrid } from "./mandatory-by-business-type-compute-submitted.constants";

const SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_UNDEFINED: IMandatoryByBusinessType = {
    requestStatus: undefined,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_NEW: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_NEW_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.NEW_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: false,
    fb: false,
    hybrid: false
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_DRAFT: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.DRAFT,
    action: LOCATION_ACTIONS.SAVE_PENDING_APPROVAL,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL,
    action: LOCATION_ACTIONS.SAVE_SUBMITTED,
    retail: true,
    fb: false,
    hybrid: true
};

const SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_SUBMITTED: IMandatoryByBusinessType = {
    requestStatus: REQUEST_STATUS.SUBMITTED,
    action: LOCATION_ACTIONS.SAVE_AS_DRAFT,
    retail: getSubmittedRetail(SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_DRAFT),
    fb: getSubmittedFb(SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_DRAFT),
    hybrid:  getSubmittedHybrid(SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_DRAFT, SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_DRAFT)
};

export const SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE: IMandatoryByBusinessType[] = [
    SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_UNDEFINED,
    SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_UNDEFINED,
    SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_UNDEFINED,
    SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_NEW,
    SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_NEW,
    SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_NEW_PENDING_APPROVAL,
    SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_DRAFT,
    SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_DRAFT,
    SAP_SITE_GROUPING_REQUIRED_SAVE_PENDING_APPROVAL_DRAFT,
    SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_CHANGE_PENDING_APPROVAL,
    SAP_SITE_GROUPING_REQUIRED_SAVE_SUBMITTED_CHANGE_PENDING_APPROVAL,
    SAP_SITE_GROUPING_REQUIRED_SAVE_AS_DRAFT_SUBMITTED
];