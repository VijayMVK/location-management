import { SiteCreationWizardStepIndex } from '../../site-creation-edit';
import { ProgressTagModel } from '../../progress-tag';
import { SummaryRow } from './summary-row.model';

/** One section panel in the shared site-creation summary. */
export interface SummarySection {
	id: string;
	title: string;
	/** Material icon name matching the wizard step icon. */
	icon: string;
	rows: SummaryRow[];
	emptyMessage: string;
	/** Wizard step to navigate to on Edit; omit for derived/read-only sections. */
	editStep?: SiteCreationWizardStepIndex;
	statusTag?: ProgressTagModel;
	showActions: boolean;
}
