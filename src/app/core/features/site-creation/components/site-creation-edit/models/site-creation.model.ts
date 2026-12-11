import {
	CompanySelectionStepResult,
	EnrichmentStepResult,
	LocationClassificationStepResult,
	LocationIdentityStepResult,
	OperationalScheduleDetailsStepResult,
	PhysicalLocationStepResult,
} from '.';
import { WIZARD_STEP_LABEL, WizardStepStatus } from '..';
import { SummarySubmitApprovalStepResult } from './summary-submit-approval-step-result';

export interface WizardStepDto {
	stepKey: string;
	label: string;
	sequenceNo: number;
	status: WizardStepStatus;
}

export interface SiteCreationRequestDTO {
	requestId: number;
	requestCode: string;

	globalShopCode: string;
	// globalName: string;
	// overallStatus: OverallStatus;
	// approvalStatus: ApprovalStatus;
	// rejectionReason: string;
	currentWizardStep?: number;
	// submittedAt: Date;

	wizardSteps?: WizardStepDto[] | null;
	readOnlyFields?: string[];

	/** Present on full request / grid rows that reached that step; absent otherwise. */
	companySelection?: CompanySelectionStepResult;
	locationClassification?: LocationClassificationStepResult;
	locationIdentity?: LocationIdentityStepResult;
	physicalLocation?: PhysicalLocationStepResult;
	operationalScheduleDetails?: OperationalScheduleDetailsStepResult;
	enrichment?: EnrichmentStepResult;
	/** Present after Step 7 submit; absent on overview / earlier steps. */
	summarySubmitApproval?: SummarySubmitApprovalStepResult;
}

export class SiteCreationRequest {
	requestId?: number;
	requestCode?: string;
	globalShopCode?: string;
	wizardSteps: Map<WIZARD_STEP_LABEL, WizardStepStatus>;
	companySelection?: CompanySelectionStepResult;
	locationClassification?: LocationClassificationStepResult;
	locationIdentity?: LocationIdentityStepResult;
	physicalLocation?: PhysicalLocationStepResult;
	operationalScheduleDetails?: OperationalScheduleDetailsStepResult;
	enrichment?: EnrichmentStepResult;
	summarySubmitApproval?: SummarySubmitApprovalStepResult;

	constructor() {
		this.wizardSteps = createDefaultWizardSteps();
	}

	static fromDto(dto: SiteCreationRequestDTO) {
		const request = new SiteCreationRequest();
		request.requestId = dto.requestId;
		request.requestCode = dto.requestCode;
		request.globalShopCode = dto.globalShopCode;
		request.companySelection = dto.companySelection;
		request.locationClassification = dto.locationClassification;
		request.locationIdentity = dto.locationIdentity;
		request.physicalLocation = dto.physicalLocation;
		request.operationalScheduleDetails = dto.operationalScheduleDetails;
		request.enrichment = dto.enrichment;
		request.summarySubmitApproval = dto.summarySubmitApproval;

		request.wizardSteps = createDefaultWizardSteps();
		(dto.wizardSteps ?? []).forEach(step => {
			request.wizardSteps.set(step.label as WIZARD_STEP_LABEL, step.status as WizardStepStatus);
		});
		return request;
	}
}

export function createDefaultWizardSteps(): Map<WIZARD_STEP_LABEL, WizardStepStatus> {
	return new Map<WIZARD_STEP_LABEL, WizardStepStatus>([
		[WIZARD_STEP_LABEL.COMPANY_SELECTION, WizardStepStatus.CURRENT],
		[WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION, WizardStepStatus.NOT_STARTED],
		[WIZARD_STEP_LABEL.LOCATION_IDENTITY, WizardStepStatus.NOT_STARTED],
		[WIZARD_STEP_LABEL.PHYSICAL_LOCATION, WizardStepStatus.NOT_STARTED],
		[WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS, WizardStepStatus.NOT_STARTED],
		[WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT, WizardStepStatus.NOT_STARTED],
		[WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL, WizardStepStatus.NOT_STARTED],
	]);
}
