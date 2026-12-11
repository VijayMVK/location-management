import { SiteCreationRequest } from '../../site-creation-edit/models';
import {
	OverallStatus,
	RequestAction,
	StageProgressStatus,
} from '../site-creation-grid/constants';

/** One main-process stage on a dashboard row (`processStages[]`). */
export interface ProcessStageDTO {
	stageKey: ProcessStageKey;
	label: string;
	status: StageProgressStatus;
	startedAt?: string | null;
	completedAt?: string | null;
}

export type ProcessStageKey =
	| 'LM_PROCESS'
	| 'PROFIT_COST_CENTRE'
	| 'SAP'
	| 'GAMMA'
	| 'DONE';

/**
 * Hydrated grid row from `GET /api/sm/site-creation/requests-dashboard`
 * (Spring `Page` content item).
 */
export interface SiteCreationRowDTO {
	requestId: number;
	requestCode: string;
	/** Request payload for the expanded details / wizard hand-off. */
	lmProcess: SiteCreationRequest;
	globalName: string | null;
	locationType: string | null;
	companyName: string | null;
	region: string | null;
	/** Display name when present; falls back to `requesterEmail`. */
	requesterName: string | null;
	requesterEmail: string | null;
	overallStatus: OverallStatus;
	/** Present when overallStatus is RETURNED_FOR_MODIFICATION. */
	returnReason: string | null;
	/** Present when overallStatus is REJECTED. */
	rejectionReason: string | null;
	processStages: ProcessStageDTO[];
	actionRequired: boolean;
	availableActions: RequestAction[];
	daysOpen: number | null;
	daysWaiting: number | null;
	submittedAt: Date | null;
	createdAt: Date;
	lastUpdatedAt: Date | null;
}
