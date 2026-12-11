import { IMandatoryByBusinessType } from "app/shared/models/mandatory-by-business-type.model";

export function getSubmittedRetail(draftSave: IMandatoryByBusinessType, draftSubmit: IMandatoryByBusinessType, draftSubmitForApproval: IMandatoryByBusinessType): boolean {
    return draftSave.retail || draftSubmit.retail || draftSubmitForApproval.retail;
}

export function getSubmittedFb(draftSave: IMandatoryByBusinessType, draftSubmit: IMandatoryByBusinessType, draftSubmitForApproval: IMandatoryByBusinessType): boolean {
    return draftSave.fb || draftSubmit.fb || draftSubmitForApproval.fb;
}

export function getSubmittedHybrid(draftSave: IMandatoryByBusinessType, draftSubmit: IMandatoryByBusinessType, draftSubmitForApproval: IMandatoryByBusinessType): boolean {
    return draftSave.hybrid || draftSubmit.hybrid || draftSubmitForApproval.hybrid;
}