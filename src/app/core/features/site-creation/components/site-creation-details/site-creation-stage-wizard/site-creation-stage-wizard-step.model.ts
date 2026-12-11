import { WizardStepStatusType } from '@avolta-ag/ng-library/components/wizard/wizard-types';
import { ProcessStageKey } from '../../site-creation-overview/models';

export interface SiteCreationStageWizardStep {
	stageKey: ProcessStageKey;
	label: string;
	icon: string;
	statusLabel: string;
	wizardStatus: WizardStepStatusType;
	tooltip: string;
	/**
	 * True for MANUAL_CODE_ENTRY stages (Profit / Cost Centre, SAP, Gamma)
	 * when the stage is waiting for the requester to enter a returned code.
	 */
	canEnterCode: boolean;
}
