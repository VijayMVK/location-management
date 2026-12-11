import { DASHBOARD_KPI_EMPTY } from './site-creation-dashboard-summary.model';
import {
	DashboardSummaryWire,
	tabIdForDashboardTile,
	toDashboardSummaryDto,
	toDashboardSummaryView,
	toRequestListFilters,
} from './site-creation-dashboard-summary.mapper';

const summaryWire: DashboardSummaryWire = {
	tiles: [
		{ tile: 'ACTIVE', count: 1, view: 'active' },
		{ tile: 'PENDING_APPROVAL', count: 5, view: 'pending-approval' },
		{ tile: 'BLOCKED', count: 0, view: 'blocked' },
		{
			tile: 'SITE_CREATED_THIS_MONTH',
			count: 4,
			view: 'completed',
			completedFrom: '2026-11-01',
			completedTo: '2026-11-30',
		},
		{ tile: 'REJECTED', count: 2, view: 'rejected' },
	],
	kpis: {
		total: 36,
		completed: 4,
		inProgress: 1,
		rejected: 2,
		averageEndToEndDays: 1.7,
		stageDurations: [
			{ stage: 'LM_PROCESS', label: 'LM Process', averageDays: 0 },
			{ stage: 'PROFIT_COST_CENTRE', label: 'Profit / Cost Centre', averageDays: 1.7 },
			{ stage: 'SAP', label: 'SAP Site' },
			{ stage: 'GAMMA', label: 'Gamma Site' },
		],
		bottleneckStage: 'PROFIT_COST_CENTRE',
	},
};

describe('site creation dashboard summary mapper', () => {
	it('maps the live summary payload, including omitted stage averages', () => {
		const dto = toDashboardSummaryDto(summaryWire);

		expect(dto.tiles.map(tile => [tile.tile, tile.view, tile.completedFrom, tile.completedTo])).toEqual([
			['ACTIVE', 'active', null, null],
			['PENDING_APPROVAL', 'pending-approval', null, null],
			['BLOCKED', 'blocked', null, null],
			['SITE_CREATED_THIS_MONTH', 'completed', '2026-11-01', '2026-11-30'],
			['REJECTED', 'rejected', null, null],
		]);
		expect(dto.kpis).toEqual({
			total: 36,
			completed: 4,
			inProgress: 1,
			rejected: 2,
			averageEndToEndDays: 1.7,
			stages: [
				{ stage: 'LM_PROCESS', label: 'LM Process', averageDays: 0 },
				{ stage: 'PROFIT_COST_CENTRE', label: 'Profit / Cost Centre', averageDays: 1.7 },
				{ stage: 'SAP', label: 'SAP Site', averageDays: null },
				{ stage: 'GAMMA', label: 'Gamma Site', averageDays: null },
			],
			bottleneckStage: 'PROFIT_COST_CENTRE',
		});
	});

	it('renders KPI counts, a zero duration, a null duration, and the bottleneck', () => {
		const view = toDashboardSummaryView(toDashboardSummaryDto(summaryWire));

		expect(view.counts.map(count => [count.label, count.count, count.unit])).toEqual([
			['Total requests', 36, 'REQUESTS'],
			['Completed', 4, 'REQUESTS'],
			['In progress', 1, 'REQUEST'],
			['Rejected', 2, 'REQUESTS'],
		]);
		expect(view.tiles.map(tile => [tile.label, tile.count, tile.view])).toEqual([
			['Active', 1, 'active'],
			['Pending approval', 5, 'pending-approval'],
			['Blocked', 0, 'blocked'],
			['Site created this month', 4, 'completed'],
			['Rejected', 2, 'rejected'],
		]);
		expect(view.metrics.map(metric => [metric.label, metric.displayValue, metric.unit, metric.empty, metric.bottleneck])).toEqual([
			['Avg. completion time', '1.7', 'DAYS', false, false],
			['LM Process', '0', 'DAYS', false, false],
			['Profit / Cost Centre', '1.7', 'DAYS', false, true],
			['SAP Site', DASHBOARD_KPI_EMPTY, null, true, false],
			['Gamma Site', DASHBOARD_KPI_EMPTY, null, true, false],
		]);
	});

	it('opens the request tab from the tile view, including this month', () => {
		const view = toDashboardSummaryView(toDashboardSummaryDto(summaryWire));
		const tabFor = (key: string) => tabIdForDashboardTile(view.tiles.find(tile => tile.key === key)!);

		expect(tabFor('ACTIVE')).toBe('overview-fill');
		expect(tabFor('PENDING_APPROVAL')).toBe('details-fill');
		expect(tabFor('BLOCKED')).toBe('blocked-fill');
		expect(tabFor('SITE_CREATED_THIS_MONTH')).toBe('completed-fill');
		expect(tabFor('REJECTED')).toBe('rejected-fill');
	});

	it('puts tile counts on the filters beside Settings, and the KPI total on All', () => {
		const filters = toRequestListFilters(toDashboardSummaryView(toDashboardSummaryDto(summaryWire)));

		expect(filters).toEqual([
			{ id: 'all-fill', label: 'All', count: 36 },
			{ id: 'overview-fill', label: 'Active', count: 1 },
			{ id: 'details-fill', label: 'Pending approval', count: 5 },
			{ id: 'blocked-fill', label: 'Blocked', count: 0 },
			{ id: 'completed-fill', label: 'Site created this month', count: 4 },
			{ id: 'rejected-fill', label: 'Rejected', count: 2 },
		]);
	});

	it('tolerates a missing body', () => {
		const dto = toDashboardSummaryDto(null);
		expect(dto.tiles).toEqual([]);
		expect(dto.kpis.averageEndToEndDays).toBeNull();
		expect(dto.kpis.stages).toEqual([]);
		expect(dto.kpis.total).toBe(0);
	});
});
