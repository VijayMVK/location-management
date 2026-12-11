import { OverallStatus, RequestAction } from './components/site-creation-overview/site-creation-grid/constants';

/** Fields the dashboard uses to say whether the current user may continue a request. */
export interface SiteCreationEditAccess {
	overallStatus?: string | null;
	actionRequired?: boolean;
	availableActions?: readonly string[] | null;
}

/**
 * Edit is granted by the backend for the current user, not by status alone.
 * `CONTINUE` is sent only to the original requester. When actions are omitted,
 * `actionRequired` is the same per-user signal for drafts and returned requests.
 */
export function canEditSiteCreationRequest(row: SiteCreationEditAccess): boolean {
	if (row.availableActions?.includes(RequestAction.CONTINUE)) {
		return true;
	}
	return (
		!!row.actionRequired &&
		(row.overallStatus === OverallStatus.DRAFT ||
			row.overallStatus === OverallStatus.RETURNED_FOR_MODIFICATION)
	);
}
