import { IGridFilterCondition } from '@avolta-ag/ng-library/components/grid';

/** Request list views selected by the operational tabs. */
export type SiteCreationOverviewView =
	| 'active'
	| 'pending-approval'
	| 'blocked'
	| 'completed'
	| 'rejected'
	| 'all';

/** Column filters collected from the grid; the service maps these to BE query params. */
export interface SiteCreationRowsFilters {
	requestCode?: string;
	globalName?: string;
	locationTypes?: string[];
	companies?: string[];
	regions?: string[];
	overallStatuses?: string[];
	requester?: string;
	/** ISO date (`yyyy-MM-dd`). */
	createdAt?: string;
	lastUpdatedAt?: string;
}

/**
 * Predicate metadata for one filter field (companies-style).
 * Sent as `filterConditions` JSON so BE can honor equals / not_equals / etc.
 */
export interface SiteCreationRowsFilterCondition {
	field: keyof SiteCreationRowsFilters;
	condition: IGridFilterCondition['condition'];
	operator: NonNullable<IGridFilterCondition['operator']>;
}

/** Page, sort and filters chosen in the grid. */
export interface SiteCreationRowsGridQuery {
	page: number;
	size: number;
	/** Spring `sort` params, e.g. `['updatedAt,desc']`. */
	sort: string[];
	filters: SiteCreationRowsFilters;
	filterConditions?: SiteCreationRowsFilterCondition[];
}

/**
 * Completion window from a dashboard tile (`completedFrom` / `completedTo`).
 * Sent beside `view`. The backend decides which statuses that view includes.
 */
export interface SiteCreationTileFilter {
	/** ISO date (`yyyy-MM-dd`). Present for Site created this month. */
	completedFrom: string | null;
	/** ISO date (`yyyy-MM-dd`). Present for Site created this month. */
	completedTo: string | null;
}

/** Grid query plus the selected tab's view. */
export interface SiteCreationRowsQuery extends SiteCreationRowsGridQuery {
	view: SiteCreationOverviewView;
	/**
	 * When set, adds the tile's completion window. Status membership stays on
	 * the backend via `view` — the request does not list those statuses.
	 */
	tileFilter?: SiteCreationTileFilter | null;
}
