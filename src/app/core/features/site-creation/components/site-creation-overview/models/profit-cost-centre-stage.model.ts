/**
 * Wire DTO from `GET|POST …/stages/{stageKey}` (ExternalCodeStageController).
 * Shared across Profit / Cost Centre, and later SAP / Gamma.
 * BE omits null fields; stage lifecycle status comes from overview `processStages`,
 * not this payload (`status` was removed as invalid).
 */
export interface ExternalStageDTO {
	startedAt?: string | null;
	completedAt?: string | null;
	code?: string | null;
	entryDate?: string | null;
	guidanceText?: string | null;
	guidanceLink?: string | null;
	packageAvailable?: boolean;
}

/**
 * Body for `POST …/stages/{stageKey}/code`.
 * Maps 1:1 from the shared Enter Code dialog's `{ code }`.
 */
export interface EnterStageCodeRequest {
	code: string;
}

/** @deprecated Use {@link ExternalStageDTO}. */
export type ProfitCostCentreStageDTO = ExternalStageDTO;

/** @deprecated Use {@link EnterStageCodeRequest}. */
export type EnterCfinSiteCodeRequest = EnterStageCodeRequest;
