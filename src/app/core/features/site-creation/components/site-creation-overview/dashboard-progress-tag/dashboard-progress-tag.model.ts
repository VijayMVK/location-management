import { ProgressStatus, ProgressTagModel } from '../../progress-tag';

/** Dashboard-only process and header states. */
export enum DashboardProgressStatus {
	WAITING_FOR_INPUT = 'waiting-for-input',
	BLOCKED = 'blocked',
	ENRICHMENT = 'enrichment',
	BLANK = 'blank',
}

/** Dashboard colours for overall request statuses. */
export enum OverallStatusSeverity {
	GREY = 'grey',
	BLUE = 'blue',
	AMBER = 'amber',
	YELLOW = 'yellow',
	RED = 'red',
	GREEN = 'green',
	LIME = 'lime',
	DARK_GREEN = 'dark-green',
	DARK_GREY = 'dark-grey',
}

/** Extended severity set accepted by dashboard progress tags. */
export type DashboardProgressTagSeverity = ProgressStatus | DashboardProgressStatus | OverallStatusSeverity;

/** Dashboard extension of the shared progress-tag presentation model. */
export type DashboardProgressTagModel = ProgressTagModel<DashboardProgressTagSeverity>;

/** Default icons for dashboard-only states; overall-status tags remain text-only. */
export const DASHBOARD_PROGRESS_STATUS_ICON: Partial<Record<DashboardProgressTagSeverity, string>> = {
	[DashboardProgressStatus.WAITING_FOR_INPUT]: 'hourglass_empty',
	[DashboardProgressStatus.BLOCKED]: 'cancel',
	[DashboardProgressStatus.ENRICHMENT]: 'edit',
	[DashboardProgressStatus.BLANK]: '',
};
