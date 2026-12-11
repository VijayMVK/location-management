import { SiteCreationWizardStep } from './site-creation-stepper/models';

/** The wizard's activeIndex value for each step, used to key the per-step validity hashmap in SiteCreationEditService. */
export enum SiteCreationWizardStepIndex {
	COMPANY_SELECTION = 0,
	LOCATION_CLASSIFICATION = 1,
	LOCATION_IDENTITY = 2,
	PHYSICAL_LOCATION = 3,
	OPERATIONAL_SCHEDULE_DETAILS = 4,
	ENRICHMENT = 5,
	SUMMARY = 6,
}

/** API path segment used to save each wizard step. */
export const SITE_CREATION_WIZARD_STEP_PATH: Record<SiteCreationWizardStepIndex, string> = {
	[SiteCreationWizardStepIndex.COMPANY_SELECTION]: 'company-selection',
	[SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION]: 'location-classification',
	[SiteCreationWizardStepIndex.LOCATION_IDENTITY]: 'location-identity',
	[SiteCreationWizardStepIndex.PHYSICAL_LOCATION]: 'physical-location',
	[SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS]: 'operational-schedule-details',
	[SiteCreationWizardStepIndex.ENRICHMENT]: 'enrichment',
	[SiteCreationWizardStepIndex.SUMMARY]: 'summary',
};

/** Identifies the active wizard step in child route data. */
export const WIZARD_STEP_INDEX_ROUTE_DATA_KEY = 'stepIndex';

export enum WIZARD_STEP_LABEL {
	COMPANY_SELECTION = 'Company Selection',
	LOCATION_CLASSIFICATION = 'Location Classification',
	LOCATION_IDENTITY = 'Location Identity',
	PHYSICAL_LOCATION = 'Physical Location',
	OPERATIONAL_AND_SCHEDULE_DETAILS = 'Operational and Schedule Details',
	ADDITIONAL_LM_ENRICHMENT = 'Enrichment',
	SUMMARY_AND_SUBMIT_FOR_APPROVAL = 'Summary and Submit',
}

export enum WizardStepStatus {
	NOT_STARTED = 'NOT_STARTED',
	CURRENT = 'CURRENT',
	COMPLETED = 'COMPLETED',
	SKIPPED = 'SKIPPED',
}

export const WIZARD_STEP_STATUS_LABEL: Record<WizardStepStatus, string> = {
	[WizardStepStatus.NOT_STARTED]: 'Not Started',
	[WizardStepStatus.CURRENT]: 'Current',
	[WizardStepStatus.COMPLETED]: 'Completed',
	[WizardStepStatus.SKIPPED]: 'Skipped',
};

export const WIZARD_STEP_LIST = [
	WIZARD_STEP_LABEL.COMPANY_SELECTION,
	WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION,
	WIZARD_STEP_LABEL.LOCATION_IDENTITY,
	WIZARD_STEP_LABEL.PHYSICAL_LOCATION,
	WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS,
	WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT,
	WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL,
];

export const WIZARD_STEP_ICON: Record<WIZARD_STEP_LABEL, string> = {
	[WIZARD_STEP_LABEL.COMPANY_SELECTION]: 'business',
	[WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION]: 'category',
	[WIZARD_STEP_LABEL.LOCATION_IDENTITY]: 'badge',
	[WIZARD_STEP_LABEL.PHYSICAL_LOCATION]: 'location_on',
	[WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS]: 'schedule',
	[WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT]: 'edit',
	[WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL]: 'assignment_turned_in',
};

export const WIZARD_STEP_DEFINITION: Record<WIZARD_STEP_LABEL, Omit<SiteCreationWizardStep, 'stepStatus'>> = {
	[WIZARD_STEP_LABEL.COMPANY_SELECTION]: {
		label: WIZARD_STEP_LABEL.COMPANY_SELECTION,
		subLabel: 'Step 1',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.COMPANY_SELECTION],
	},
	[WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION]: {
		label: WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION,
		subLabel: 'Step 2',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION],
	},
	[WIZARD_STEP_LABEL.LOCATION_IDENTITY]: {
		label: WIZARD_STEP_LABEL.LOCATION_IDENTITY,
		subLabel: 'Step 3',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.LOCATION_IDENTITY],
	},
	[WIZARD_STEP_LABEL.PHYSICAL_LOCATION]: {
		label: WIZARD_STEP_LABEL.PHYSICAL_LOCATION,
		subLabel: 'Step 4',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.PHYSICAL_LOCATION],
	},
	[WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS]: {
		label: WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS,
		subLabel: 'Step 5',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS],
	},
	[WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT]: {
		label: WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT,
		subLabel: 'Step 6',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT],
	},
	[WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL]: {
		label: WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL,
		subLabel: 'Step 7',
		stepIcon: WIZARD_STEP_ICON[WIZARD_STEP_LABEL.SUMMARY_AND_SUBMIT_FOR_APPROVAL],
	},
};
