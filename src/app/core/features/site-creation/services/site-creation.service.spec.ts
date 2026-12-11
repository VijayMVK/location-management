import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SiteCreationOverviewDTO } from '../components/site-creation-overview/models';
import { OverallStatus, RequestAction } from '../components/site-creation-overview/site-creation-grid/constants';
import { SiteCreationRow } from '../components/site-creation-overview/site-creation-grid/models';
import { SC_API_URL, SiteCreationService } from './site-creation.service';

describe('SiteCreationService', () => {
	let service: SiteCreationService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting()],
		});
		service = TestBed.inject(SiteCreationService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it('returns a stub request when requestCode is empty', done => {
		jest.useFakeTimers();
		service.getSiteCreationRequest('').subscribe(request => {
			expect(request.requestCode).toBeUndefined();
			done();
		});
		jest.advanceTimersByTime(250);
		jest.useRealTimers();
	});

	it('loads and saves site creation requests', () => {
		service.getSiteCreationRequest('REQ-1').subscribe(request => {
			expect(request.requestCode).toBe('REQ-1');
		});
		const get = http.expectOne(`${SC_API_URL}requests/REQ-1`);
		expect(get.request.method).toBe('GET');
		get.flush({
			requestId: 1,
			requestCode: 'REQ-1',
			globalShopCode: 'G1',
			wizardSteps: [],
		});

		service.saveSiteCreationRequest('company-selection', 'REQ-1', { companyId: 9 }, true).subscribe(code => {
			expect(code).toBe('REQ-1');
		});
		const save = http.expectOne(`${SC_API_URL}requests/REQ-1/company-selection/draft`);
		expect(save.request.method).toBe('POST');
		save.flush({
			requestId: 1,
			requestCode: 'REQ-1',
			globalShopCode: 'G1',
			wizardSteps: [],
		});
	});

	it('loads dashboard rows and posts approval / return decisions', () => {
		service
			.getSiteCreationRows({
				page: 0,
				size: 20,
				sort: [],
				view: 'all',
				filters: { requestCode: 'REQ-9' },
			})
			.subscribe(page => {
				expect(page.content[0].requestCode).toBe('REQ-9');
				expect(page.totalElements).toBe(1);
			});

		const dashboard = http.expectOne(req => req.url === `${SC_API_URL}requests-dashboard`);
		expect(dashboard.request.method).toBe('GET');
		expect(dashboard.request.params.get('view')).toBe('all');
		expect(dashboard.request.params.get('requestCode')).toBe('REQ-9');
		expect(dashboard.request.params.has('overallStatuses')).toBe(false);
		dashboard.flush({
			content: [
				{
					requestId: 9,
					requestCode: 'REQ-9',
					overallStatus: OverallStatus.PENDING_APPROVAL,
					createdAt: '2026-01-01T00:00:00.000Z',
				},
			],
			filters: {
				locationTypes: [],
				companies: [],
				regions: [],
				overallStatuses: [],
			},
			totalElements: 1,
			number: 0,
			size: 20,
			totalPages: 1,
		});

		service
			.submitApproval('REQ-9', { decision: 'APPROVED', reason: 'ok' })
			.subscribe(row => expect(row.requestCode).toBe('REQ-9'));
		const approval = http.expectOne(`${SC_API_URL}requests/REQ-9/approval`);
		expect(approval.request.method).toBe('POST');
		approval.flush({
			requestId: 9,
			requestCode: 'REQ-9',
			overallStatus: OverallStatus.APPROVED_IN_PROGRESS,
			createdAt: '2026-01-01T00:00:00.000Z',
			availableActions: [RequestAction.CONTINUE],
		});

		service
			.returnForModification('REQ-9', { reason: 'Fix company', targetStep: 'company-selection' })
			.subscribe(row => expect(row.requestCode).toBe('REQ-9'));
		const returned = http.expectOne(`${SC_API_URL}requests/REQ-9/return`);
		expect(returned.request.method).toBe('POST');
		returned.flush({
			requestId: 9,
			requestCode: 'REQ-9',
			overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
			createdAt: '2026-01-01T00:00:00.000Z',
		});
	});

	it('loads the active view without status or completion filters', () => {
		service
			.getSiteCreationRows({
				page: 0,
				size: 20,
				sort: [],
				view: 'active',
				filters: { overallStatuses: [OverallStatus.WAITING_FOR_INPUT] },
				tileFilter: { completedFrom: null, completedTo: null },
			})
			.subscribe();

		const dashboard = http.expectOne(req => req.url === `${SC_API_URL}requests-dashboard`);
		expect(dashboard.request.params.get('view')).toBe('active');
		expect(dashboard.request.params.get('page')).toBe('0');
		expect(dashboard.request.params.get('size')).toBe('20');
		expect(dashboard.request.params.has('overallStatuses')).toBe(false);
		expect(dashboard.request.params.has('completedFrom')).toBe(false);
		expect(dashboard.request.params.has('completedTo')).toBe(false);
		dashboard.flush({
			content: [],
			filters: { locationTypes: [], companies: [], regions: [], overallStatuses: [] },
			totalElements: 0,
			number: 0,
			size: 20,
			totalPages: 0,
		});
	});

	it('stores rows via setRows', () => {
		const rows = [{ requestCode: 'REQ-1' } as SiteCreationRow];
		service.setRows(rows);
		expect((service as unknown as { rows: readonly SiteCreationRow[] }).rows).toBe(rows);
	});

	it('loads the request timeline as a bare event array', () => {
		const entries = [
			{
				occurredAt: '2026-11-10T10:48:50.324906300Z',
				actorName: 'System',
				stage: 'LM Process',
				eventType: 'WIZARD_SAVED',
				detail: 'Step WIZARD_STEP_5 saved',
			},
		];

		service.getRequestTimeline('SCR/00032').subscribe(timeline => {
			expect(timeline).toEqual(entries);
		});

		const req = http.expectOne(`${SC_API_URL}requests/${encodeURIComponent('SCR/00032')}/timeline`);
		expect(req.request.method).toBe('GET');
		req.flush(entries);
	});

	describe('overview, stage completion and cache', () => {
		const wireRow = (requestCode: string) => ({
			requestId: 5,
			requestCode,
			overallStatus: OverallStatus.APPROVED_IN_PROGRESS,
			createdAt: '2026-01-01T00:00:00.000Z',
		});

		function loadOverview(requestCode: string, stages: unknown[] | undefined = []) {
			service.getRequestOverview(requestCode).subscribe();
			const req = http.expectOne(`${SC_API_URL}requests/${encodeURIComponent(requestCode)}/overview`);
			req.flush({ row: wireRow(requestCode), stages });
		}

		it('returns undefined for a request that is not cached', () => {
			expect(service.getCachedOverview('REQ-NONE')).toBeUndefined();
		});

		it('GETs the overview, caches it and maps missing optional stage fields to null', () => {
			let result: SiteCreationOverviewDTO | undefined;
			service.getRequestOverview('REQ-5').subscribe(overview => (result = overview));

			const req = http.expectOne(`${SC_API_URL}requests/REQ-5/overview`);
			expect(req.request.method).toBe('GET');
			req.flush({
				row: wireRow('REQ-5'),
				stages: [
					{ stageKey: 'LM_PROCESS', status: 'COMPLETED' },
					{
						stageKey: 'SAP',
						status: 'IN_PROGRESS',
						lastActionBy: 'ada',
						lastActionAt: '2026-01-02T00:00:00.000Z',
						whoNeedsToAct: 'Supervisor',
						codeOrReference: 'SAP-1',
						snowTicketId: 'SNOW-1',
						startedAt: '2026-01-01T00:00:00.000Z',
						completedAt: '2026-01-03T00:00:00.000Z',
					},
				],
			});

			expect(result?.row.requestCode).toBe('REQ-5');
			expect(result?.stages[0]).toEqual({
				stageKey: 'LM_PROCESS',
				label: 'LM Process',
				status: 'COMPLETED',
				lastActionBy: null,
				lastActionAt: null,
				whoNeedsToAct: null,
				codeOrReference: null,
				snowTicketId: null,
				startedAt: null,
				completedAt: null,
			});
			expect(result?.stages[1]).toEqual({
				stageKey: 'SAP',
				label: 'SAP Site',
				status: 'IN_PROGRESS',
				lastActionBy: 'ada',
				lastActionAt: '2026-01-02T00:00:00.000Z',
				whoNeedsToAct: 'Supervisor',
				codeOrReference: 'SAP-1',
				snowTicketId: 'SNOW-1',
				startedAt: '2026-01-01T00:00:00.000Z',
				completedAt: '2026-01-03T00:00:00.000Z',
			});
			expect(service.getCachedOverview('REQ-5')).toBe(result);
		});

		it('maps undefined stages to an empty array', () => {
			loadOverview('REQ-5', undefined);
			expect(service.getCachedOverview('REQ-5')?.stages).toEqual([]);
		});

		it('invalidates the cached overview after submitApproval', () => {
			loadOverview('REQ-5');
			loadOverview('REQ-OTHER');
			expect(service.getCachedOverview('REQ-5')).toBeDefined();

			service.submitApproval('REQ-5', { decision: 'REJECTED', reason: 'no' }).subscribe();
			http.expectOne(`${SC_API_URL}requests/REQ-5/approval`).flush(wireRow('REQ-5'));

			expect(service.getCachedOverview('REQ-5')).toBeUndefined();
			expect(service.getCachedOverview('REQ-OTHER')).toBeDefined();
		});

		it('invalidates the cached overview after returnForModification', () => {
			loadOverview('REQ-5');
			expect(service.getCachedOverview('REQ-5')).toBeDefined();

			service.returnForModification('REQ-5', { reason: 'Fix it' }).subscribe();
			http.expectOne(`${SC_API_URL}requests/REQ-5/return`).flush(wireRow('REQ-5'));

			expect(service.getCachedOverview('REQ-5')).toBeUndefined();
		});

		it('sends operationsGrouping and wsrl fields in the approval body', () => {
			const body = {
				decision: 'APPROVED' as const,
				reason: 'looks good',
				operationsGrouping: 'Group A',
				wsrl1: 'W1',
				wsrl2: 'W2',
				wsrl3: 'W3',
			};
			service.submitApproval('REQ-5', body).subscribe();

			const req = http.expectOne(`${SC_API_URL}requests/REQ-5/approval`);
			expect(req.request.body).toEqual(body);
			req.flush(wireRow('REQ-5'));
		});

		it('encodes special characters in request codes', () => {
			const code = 'REQ/1 #?&';
			const encoded = encodeURIComponent(code);

			service.getSiteCreationRequest(code).subscribe();
			http.expectOne(`${SC_API_URL}requests/${encoded}`).flush({
				requestId: 1,
				requestCode: code,
				globalShopCode: 'G1',
				wizardSteps: [],
			});

			service.submitApproval(code, { decision: 'APPROVED' }).subscribe();
			http.expectOne(`${SC_API_URL}requests/${encoded}/approval`).flush(wireRow(code));

			service.returnForModification(code, { reason: 'r' }).subscribe();
			http.expectOne(`${SC_API_URL}requests/${encoded}/return`).flush(wireRow(code));

			service.getRequestOverview(code).subscribe();
			http.expectOne(`${SC_API_URL}requests/${encoded}/overview`).flush({ row: wireRow(code), stages: [] });
			expect(service.getCachedOverview(code)).toBeDefined();
		});
	});

	it('loads the dashboard summary and keeps omitted stage averages null', () => {
		service.getDashboardSummary().subscribe(summary => {
			expect(summary.tiles[3]).toEqual({
				tile: 'SITE_CREATED_THIS_MONTH',
				count: 4,
				label: null,
				view: 'completed',
				completedFrom: '2026-11-01',
				completedTo: '2026-11-30',
			});
			expect(summary.kpis.total).toBe(36);
			expect(summary.kpis.averageEndToEndDays).toBe(1.7);
			expect(summary.kpis.inProgress).toBe(1);
			expect(summary.kpis.stages.map(stage => [stage.stage, stage.label, stage.averageDays])).toEqual([
				['LM_PROCESS', 'LM Process', 0],
				['PROFIT_COST_CENTRE', 'Profit / Cost Centre', 1.7],
				['SAP', 'SAP Site', null],
				['GAMMA', 'Gamma Site', null],
			]);
			expect(summary.kpis.bottleneckStage).toBe('PROFIT_COST_CENTRE');
		});

		const request = http.expectOne(`${SC_API_URL}dashboard/summary`);
		expect(request.request.method).toBe('GET');
		request.flush({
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
					{ stage: 'LM_PROCESS', label: 'LM Process', averageDays: 0.0 },
					{ stage: 'PROFIT_COST_CENTRE', label: 'Profit / Cost Centre', averageDays: 1.7 },
					{ stage: 'SAP', label: 'SAP Site' },
					{ stage: 'GAMMA', label: 'Gamma Site' },
				],
				bottleneckStage: 'PROFIT_COST_CENTRE',
			},
		});
	});
});
