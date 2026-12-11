import {
	CompanySelectionStepResult,
	EnrichmentStepResult,
	LocationClassificationStepResult,
	LocationIdentityStepResult,
	OperationalScheduleDetailsStepResult,
	PhysicalLocationStepResult,
} from '.';

/** Payload emitted to the parent when the user selects Submit for Approval (BRD 8.4). */
export interface SiteCreationSubmissionResult {
	companySelection: CompanySelectionStepResult;
	locationClassification: LocationClassificationStepResult;
	locationIdentity: LocationIdentityStepResult;
	physicalLocation: PhysicalLocationStepResult;
	operationalScheduleDetails: OperationalScheduleDetailsStepResult;
	enrichment: EnrichmentStepResult | null;
	submittedAt: Date;
}