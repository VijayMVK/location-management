import { WizardStepStatusType } from '@avolta-ag/ng-library/components/wizard/wizard-types';
import { WizardStepTag } from '.';
import { WizardStepStatus } from '../../constants';

export interface SiteCreationWizardStep {
	label: string;
	stepStatus: WizardStepStatus;
	subLabel: string;
	stepIcon: string;
	status?: WizardStepStatusType;
	tag?: WizardStepTag;
}
