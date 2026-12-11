import { DashboardProgressTagModel } from '../dashboard-progress-tag';

/** Dashboard progress tag with optional grid-column width. */
export interface IProgressStep extends DashboardProgressTagModel {
	width?: number;
	/** Multiline hover text from overview stage detail (TSD §8.3). */
	tooltip?: string;
}
