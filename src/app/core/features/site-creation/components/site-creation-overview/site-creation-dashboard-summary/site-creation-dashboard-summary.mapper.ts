import { SiteCreationOverviewView } from '../site-creation-grid/models';
import {
	DASHBOARD_KPI_EMPTY,
	DashboardCountView,
	DashboardKpiDto,
	DashboardKpiMetricView,
	DashboardSummaryDto,
	DashboardSummaryView,
	DashboardTileDto,
	DashboardTileView,
	RequestListFilter,
	StageDurationDto,
} from './site-creation-dashboard-summary.model';

/**
 * Wire body for `GET /api/sm/site-creation/dashboard/summary`.
 * Tiles carry `view` plus optional `completedFrom` / `completedTo`.
 * KPIs carry the headline counts, `averageEndToEndDays`, and `stageDurations`.
 */
export interface DashboardSummaryWire {
	tiles?: DashboardTileWire[] | null;
	kpis?: DashboardKpiWire | null;
}

export interface DashboardTileWire {
	tile?: string | null;
	count?: number | null;
	label?: string | null;
	view?: string | null;
	completedFrom?: string | null;
	completedTo?: string | null;
}

export interface DashboardKpiWire {
	total?: number | null;
	completed?: number | null;
	inProgress?: number | null;
	rejected?: number | null;
	averageEndToEndDays?: number | null;
	stageDurations?: StageDurationWire[] | null;
	bottleneckStage?: string | null;
}

export interface StageDurationWire {
	stage?: string | null;
	label?: string | null;
	averageDays?: number | null;
}

const TILE_LABEL: Record<string, string> = {
	ACTIVE: 'Active',
	PENDING_APPROVAL: 'Pending approval',
	BLOCKED: 'Blocked',
	REJECTED: 'Rejected',
	SITE_CREATED_THIS_MONTH: 'Site created this month',
};

const TILE_VIEW: Record<string, SiteCreationOverviewView> = {
	ACTIVE: 'active',
	PENDING_APPROVAL: 'pending-approval',
	BLOCKED: 'blocked',
	REJECTED: 'rejected',
	SITE_CREATED_THIS_MONTH: 'completed',
	COMPLETED: 'completed',
	IN_PROGRESS: 'active',
};

const VIEW_TAB: Record<SiteCreationOverviewView, string> = {
	all: 'all-fill',
	active: 'overview-fill',
	'pending-approval': 'details-fill',
	blocked: 'blocked-fill',
	completed: 'completed-fill',
	rejected: 'rejected-fill',
};

/** Filters beside Settings. Labels match the tabs until a tile supplies its own. */
const REQUEST_LIST_FILTERS: ReadonlyArray<{ id: string; label: string; view: SiteCreationOverviewView }> = [
	{ id: 'all-fill', label: 'All', view: 'all' },
	{ id: 'overview-fill', label: 'Active', view: 'active' },
	{ id: 'details-fill', label: 'Pending approval', view: 'pending-approval' },
	{ id: 'blocked-fill', label: 'Blocked', view: 'blocked' },
	{ id: 'completed-fill', label: 'Completed', view: 'completed' },
	{ id: 'rejected-fill', label: 'Rejected', view: 'rejected' },
];

const OVERVIEW_VIEWS = new Set<string>(Object.keys(VIEW_TAB));

const COUNT_FIELDS: ReadonlyArray<{ key: keyof Pick<DashboardKpiDto, 'total' | 'completed' | 'inProgress' | 'rejected'>; label: string }> = [
	{ key: 'total', label: 'Total requests' },
	{ key: 'completed', label: 'Completed' },
	{ key: 'inProgress', label: 'In progress' },
	{ key: 'rejected', label: 'Rejected' },
];

export function toDashboardSummaryDto(wire: DashboardSummaryWire | null | undefined): DashboardSummaryDto {
	const kpi = wire?.kpis;
	return {
		tiles: (wire?.tiles ?? []).map(toTileDto).filter((tile): tile is DashboardTileDto => tile !== null),
		kpis: {
			total: toCount(kpi?.total),
			completed: toCount(kpi?.completed),
			inProgress: toCount(kpi?.inProgress),
			rejected: toCount(kpi?.rejected),
			averageEndToEndDays: toDays(kpi?.averageEndToEndDays),
			stages: (kpi?.stageDurations ?? [])
				.map(toStage)
				.filter((stage): stage is StageDurationDto => stage !== null),
			bottleneckStage: kpi?.bottleneckStage?.trim() || null,
		},
	};
}

export function toDashboardSummaryView(summary: DashboardSummaryDto): DashboardSummaryView {
	return {
		counts: COUNT_FIELDS.map(field => toCountView(field.key, field.label, summary.kpis[field.key])),
		tiles: summary.tiles.map(toTileView),
		metrics: toMetrics(summary.kpis),
	};
}

/** Operational tab that matches a tile's `view`. */
export function tabIdForDashboardTile(tile: DashboardTileView): string {
	return VIEW_TAB[tile.view] ?? 'all-fill';
}

/**
 * Request-list filters beside Settings.
 * All uses `kpis.total`. Each other filter uses the tile that opens the same view,
 * including its label (Site created this month) and count.
 */
export function toRequestListFilters(summary: DashboardSummaryView | null | undefined): RequestListFilter[] {
	const tiles = summary?.tiles ?? [];
	const total = summary?.counts.find(count => count.key === 'total')?.count ?? null;
	return REQUEST_LIST_FILTERS.map(filter => {
		if (filter.view === 'all') {
			return { id: filter.id, label: filter.label, count: total };
		}
		const tile = tiles.find(item => item.view === filter.view);
		return {
			id: filter.id,
			label: tile?.label ?? filter.label,
			count: tile ? tile.count : null,
		};
	});
}

function toTileDto(wire: DashboardTileWire): DashboardTileDto | null {
	const tile = wire.tile?.trim();
	if (!tile) {
		return null;
	}
	return {
		tile,
		count: toCount(wire.count),
		label: wire.label?.trim() || null,
		view: toOverviewView(wire.view, tile),
		completedFrom: wire.completedFrom?.trim() || null,
		completedTo: wire.completedTo?.trim() || null,
	};
}

function toOverviewView(view: string | null | undefined, tile: string): SiteCreationOverviewView {
	const normalized = view?.trim().toLowerCase() ?? '';
	if (OVERVIEW_VIEWS.has(normalized)) {
		return normalized as SiteCreationOverviewView;
	}
	return TILE_VIEW[tile.toUpperCase()] ?? 'all';
}

function toStage(wire: StageDurationWire): StageDurationDto | null {
	const stage = wire.stage?.trim();
	if (!stage) {
		return null;
	}
	return {
		stage,
		label: wire.label?.trim() || null,
		averageDays: toDays(wire.averageDays),
	};
}

function toTileView(tile: DashboardTileDto): DashboardTileView {
	const key = tile.tile.toUpperCase();
	return {
		key,
		label: tile.label || TILE_LABEL[key] || humanize(tile.tile),
		count: tile.count,
		unit: requestUnit(tile.count),
		view: tile.view,
		completedFrom: tile.completedFrom,
		completedTo: tile.completedTo,
	};
}

function toCountView(key: string, label: string, count: number): DashboardCountView {
	return { key, label, count, unit: requestUnit(count) };
}

function toMetrics(kpis: DashboardKpiDto): DashboardKpiMetricView[] {
	const bottleneck = kpis.bottleneckStage?.trim().toUpperCase() ?? '';
	return [
		toCompletionMetric(kpis.averageEndToEndDays),
		...kpis.stages.map(stage => toStageMetric(stage, bottleneck)),
	];
}

function toCompletionMetric(days: number | null): DashboardKpiMetricView {
	return {
		key: 'average-end-to-end',
		label: 'Avg. completion time',
		title: 'Average of completed date minus created date',
		...daysDisplay(days),
		bottleneck: false,
	};
}

function toStageMetric(stage: StageDurationDto, bottleneck: string): DashboardKpiMetricView {
	const key = stage.stage.toUpperCase();
	const label = stage.label || humanize(stage.stage);
	return {
		key: `stage:${key}`,
		label,
		title: label,
		...daysDisplay(stage.averageDays),
		bottleneck: !!bottleneck && bottleneck === key,
	};
}

function daysDisplay(days: number | null): Pick<DashboardKpiMetricView, 'displayValue' | 'unit' | 'empty'> {
	if (days === null) {
		return { displayValue: DASHBOARD_KPI_EMPTY, unit: null, empty: true };
	}
	const rounded = Math.round(days * 10) / 10;
	return {
		displayValue: Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1),
		unit: rounded === 1 ? 'DAY' : 'DAYS',
		empty: false,
	};
}

function requestUnit(count: number): string {
	return count === 1 ? 'REQUEST' : 'REQUESTS';
}

function toCount(value: number | null | undefined): number {
	const count = Number(value);
	return Number.isFinite(count) ? count : 0;
}

function toDays(value: number | null | undefined): number | null {
	if (value === null || value === undefined) {
		return null;
	}
	const days = Number(value);
	return Number.isFinite(days) ? days : null;
}

function humanize(value: string): string {
	const words = value
		.trim()
		.toLowerCase()
		.split(/[_\s]+/)
		.filter(Boolean);
	if (!words.length) {
		return value;
	}
	return words
		.map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
		.join(' ');
}
