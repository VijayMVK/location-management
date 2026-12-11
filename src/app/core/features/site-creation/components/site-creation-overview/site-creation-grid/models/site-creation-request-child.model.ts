import { ProcessStageDTO } from '../../models';
import { OverallStatus, RequestAction } from '../constants';

export interface ISiteCreationRequestChild {
	requestCode: string;
	parentRequestCode: string;
	availableActions: readonly RequestAction[];
	overallStatus: OverallStatus | null;
	globalName: string | null;
	/** Dashboard `processStages` — used as drill-in fallback while overview API is unavailable. */
	processStages: readonly ProcessStageDTO[];
}
