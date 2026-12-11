import { SiteCreationOverviewView } from '../site-creation-grid/models';

/** Normalized `GET /dashboard/summary` body. */
export interface DashboardSummaryDto {
	tiles: DashboardTileDto[];
	kpis: DashboardKpiDto;
}

export interface DashboardTileDto {
	tile: string;
	count: number;
	label: string | null;
	/** Request-list view the tile opens (`active`, `pending-approval`, …). */
	view: SiteCreationOverviewView;
	completedFrom: string | null;
	completedTo: string | null;
}

/** Counts, end-to-end average, and per-stage durations. Averages are null when omitted. */
export interface DashboardKpiDto {
	total: number;
	completed: number;
	inProgress: number;
	rejected: number;
	averageEndToEndDays: number | null;
	stages: StageDurationDto[];
	bottleneckStage: string | null;
}

export interface StageDurationDto {
	stage: string;
	label: string | null;
	averageDays: number | null;
}

/** Clickable operational tile. A click opens `view` and, for this month, the completion window. */
export interface DashboardTileView {
	key: string;
	label: string;
	count: number;
	unit: string;
	view: SiteCreationOverviewView;
	completedFrom: string | null;
	completedTo: string | null;
}

/** Non-clickable request count from `kpis` (Total, Completed, In progress, Rejected). */
export interface DashboardCountView {
	key: string;
	label: string;
	count: number;
	unit: string;
}

/** Duration metric. `empty` is true when the API omitted the average. */
export interface DashboardKpiMetricView {
	key: string;
	label: string;
	title: string;
	displayValue: string;
	unit: string | null;
	bottleneck: boolean;
	empty: boolean;
}

export interface DashboardSummaryView {
	counts: DashboardCountView[];
	tiles: DashboardTileView[];
	metrics: DashboardKpiMetricView[];
}

/** Request-list filter beside Settings. `count` comes from a tile, or from `kpis.total` for All. */
export interface RequestListFilter {
	id: string;
	label: string;
	count: number | null;
}

export const DASHBOARD_KPI_EMPTY = '-';
