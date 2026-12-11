import { IGridFilterCondition, IGridLazyLoadEvent } from '@avolta-ag/ng-library/components/grid';
import {
	OverallStatus,
	PROGRESS_STEP_WIDTH,
	RequestAction,
	STAGE_PROGRESS_LABEL,
	StageProgressStatus,
} from './constants';
import {
	toGridFilterOptions,
	toSiteCreationRequestsHttpParams,
	toSiteCreationRowDto,
	toSiteCreationRowsGridQuery,
	toSiteCreationRowsResponse,
	toStepProgress,
} from './site-creation-grid.mapper';
import {
	PROCESS_STAGE_DISPLAY_LABEL,
	SiteCreationOverviewDTO,
	StageDetailDTO,
} from '../models';
import { SiteCreationRow, SiteCreationRowWireDTO, SiteCreationTableResponseDTO } from './models';

function gridEvent(
	filters: IGridFilterCondition<SiteCreationRow>[] = [],
	overrides: Partial<IGridLazyLoadEvent<SiteCreationRow>> = {},
): IGridLazyLoadEvent<SiteCreationRow> {
	return {
		pageIndex: 1,
		pageSize: 20,
		sorting: { field: 'requestCode', order: 'desc' },
		filters,
		groupBy: [],
		...overrides,
	};
}

function wireRow(overrides: Partial<SiteCreationRowWireDTO> = {}): SiteCreationRowWireDTO {
	return {
		requestId: 10,
		requestCode: 'REQ-10',
		overallStatus: OverallStatus.DRAFT,
		createdAt: '2026-01-15T10:00:00.000Z',
		...overrides,
	};
}

describe('site-creation-grid.mapper', () => {
	describe('toSiteCreationRowsGridQuery', () => {
		it('maps pagination, sort aliases, and text filters including requester', () => {
			const query = toSiteCreationRowsGridQuery(
				gridEvent([
					{
						field: 'requestCode',
						value: 'REQ-1',
						filterType: 'string',
						condition: 'contains',
						operator: 'and',
					},
					{
						field: 'globalName',
						value: 'Shop',
						filterType: 'string',
						condition: 'contains',
					},
					{
						field: 'requesterName',
						value: 'Ada',
						filterType: 'string',
						condition: 'contains',
						operator: 'or',
					},
				]),
			);

			expect(query).toEqual({
				page: 1,
				size: 20,
				sort: ['requestCode,desc'],
				filters: {
					requestCode: 'REQ-1',
					globalName: 'Shop',
					requester: 'Ada',
				},
				filterConditions: [
					{ field: 'requestCode', condition: 'contains', operator: 'and' },
					{ field: 'globalName', condition: 'contains', operator: 'or' },
					{ field: 'requester', condition: 'contains', operator: 'or' },
				],
			});
		});

		it('maps multi-select and date filters and uses the raw field when sort is unmapped', () => {
			const query = toSiteCreationRowsGridQuery(
				gridEvent(
					[
						{
							field: 'locationType',
							value: null,
							values: ['Airport', 'Mall'],
							filterType: 'string',
							condition: 'equals',
							operator: 'or',
						},
						{
							field: 'companyName',
							value: 'ACME',
							filterType: 'string',
							condition: 'equals',
						},
						{
							field: 'region',
							value: null,
							values: ['EMEA'],
							filterType: 'string',
							condition: 'not_equals',
							operator: 'and',
						},
						{
							field: 'overallStatus',
							value: null,
							values: [OverallStatus.DRAFT],
							filterType: 'string',
							condition: 'equals',
						},
						{
							field: 'createdAt',
							value: '2026-03-01T00:00:00.000Z',
							filterType: 'date',
							condition: 'equals',
						},
						{
							field: 'lastUpdatedAt',
							value: new Date(Date.UTC(2026, 3, 2)),
							filterType: 'date',
							condition: 'equals',
						},
					],
					{ sorting: { field: 'overallStatusTag', order: 'asc' } },
				),
			);

			expect(query.sort).toEqual(['overallStatusTag,asc']);
			expect(query.filters).toEqual({
				locationTypes: ['Airport', 'Mall'],
				companies: ['ACME'],
				regions: ['EMEA'],
				overallStatuses: [OverallStatus.DRAFT],
				createdAt: '2026-03-01',
				lastUpdatedAt: '2026-04-02',
			});
			expect(query.filterConditions).toEqual([
				{ field: 'locationTypes', condition: 'equals', operator: 'or' },
				{ field: 'companies', condition: 'equals', operator: 'or' },
				{ field: 'regions', condition: 'not_equals', operator: 'and' },
				{ field: 'overallStatuses', condition: 'equals', operator: 'or' },
				{ field: 'createdAt', condition: 'equals', operator: 'or' },
				{ field: 'lastUpdatedAt', condition: 'equals', operator: 'or' },
			]);
		});

		it('ignores empty text, empty multi-select, invalid dates, and unknown fields', () => {
			const query = toSiteCreationRowsGridQuery(
				gridEvent([
					{ field: 'requestCode', value: '', filterType: 'string', condition: 'contains' },
					{ field: 'globalName', value: 12 as unknown as string, filterType: 'string', condition: 'contains' },
					{
						field: 'locationType',
						value: null,
						values: [],
						filterType: 'string',
						condition: 'equals',
					},
					{ field: 'createdAt', value: null, filterType: 'date', condition: 'equals' },
					{ field: 'createdAt', value: new Date('invalid'), filterType: 'date', condition: 'equals' },
					{
						field: 'daysOpen' as keyof SiteCreationRow,
						value: '1',
						filterType: 'string',
						condition: 'equals',
					},
				]),
			);

			expect(query.filters).toEqual({});
			expect(query.filterConditions).toEqual([]);
		});

		it('formats non-ISO date strings through formatDate and merges identical filter metadata', () => {
			const query = toSiteCreationRowsGridQuery(
				gridEvent([
					{
						field: 'createdAt',
						value: '03/04/2026',
						filterType: 'date',
						condition: 'equals',
						operator: 'or',
					},
					{
						field: 'region',
						value: null,
						values: ['APAC'],
						filterType: 'string',
						condition: 'equals',
						operator: 'or',
					},
					{
						field: 'region',
						value: null,
						values: ['EMEA'],
						filterType: 'string',
						condition: 'equals',
						operator: 'or',
					},
				]),
			);

			expect(query.filters.createdAt).toBe('2026-03-04');
			expect(query.filters.regions).toEqual(['APAC', 'EMEA']);
			expect(query.filterConditions).toEqual([
				{ field: 'createdAt', condition: 'equals', operator: 'or' },
				{ field: 'regions', condition: 'equals', operator: 'or' },
			]);
		});

		it('throws when the same filter field mixes different conditions or operators', () => {
			expect(() =>
				toSiteCreationRowsGridQuery(
					gridEvent([
						{
							field: 'region',
							value: null,
							values: ['APAC'],
							filterType: 'string',
							condition: 'equals',
							operator: 'or',
						},
						{
							field: 'region',
							value: null,
							values: ['EMEA'],
							filterType: 'string',
							condition: 'not_equals',
							operator: 'or',
						},
					]),
				),
			).toThrow('Site creation filter regions cannot combine different conditions or operators.');
		});

		it.each([
			['requesterName', 'requesterEmail'],
			['lastUpdatedAt', 'updatedAt'],
			['createdAt', 'createdAt'],
			['daysOpen', 'daysOpen'],
		])('maps sort field %s to %s', (field, expected) => {
			const query = toSiteCreationRowsGridQuery(
				gridEvent([], { sorting: { field: field as keyof SiteCreationRow, order: 'asc' } }),
			);
			expect(query.sort).toEqual([`${expected},asc`]);
		});

		it('returns empty sort when sorting is absent', () => {
			expect(toSiteCreationRowsGridQuery(gridEvent([], { sorting: null })).sort).toEqual([]);
		});
	});

	describe('toSiteCreationRequestsHttpParams', () => {
		it('serializes filters for the all view and drops inactive filterConditions', () => {
			const params = toSiteCreationRequestsHttpParams({
				page: 0,
				size: 20,
				sort: ['requestCode,asc'],
				view: 'all',
				filters: {
					requestCode: '  REQ-9  ',
					globalName: '  Name  ',
					overallStatuses: [OverallStatus.DRAFT],
					regions: ['EMEA'],
					locationTypes: ['Airport'],
					companies: ['ACME'],
					requester: 'Ada',
					createdAt: '2026-01-01',
					lastUpdatedAt: '2026-01-02',
				},
				filterConditions: [
					{ field: 'requestCode', condition: 'contains', operator: 'and' },
					{ field: 'regions', condition: 'equals', operator: 'or' },
					{ field: 'missing', condition: 'equals', operator: 'or' } as never,
				],
			});

			expect(params).toEqual({
				page: 0,
				size: 20,
				sort: ['requestCode,asc'],
				view: 'all',
				requestCode: 'REQ-9',
				globalName: 'Name',
				overallStatuses: OverallStatus.DRAFT,
				regions: 'EMEA',
				locationTypes: 'Airport',
				companies: 'ACME',
				requester: 'Ada',
				createdAt: '2026-01-01',
				lastUpdatedAt: '2026-01-02',
				filterConditions: JSON.stringify([
					{ field: 'requestCode', condition: 'contains', operator: 'and' },
					{ field: 'regions', condition: 'equals', operator: 'or' },
				]),
			});
		});

		it('sends the active view without status filters', () => {
			const params = toSiteCreationRequestsHttpParams({
				page: 0,
				size: 20,
				sort: [],
				view: 'active',
				filters: {},
			});

			expect(params).toEqual({
				page: 0,
				size: 20,
				sort: [],
				view: 'active',
			});
			expect(params).not.toHaveProperty('overallStatuses');
		});

		it('sends the tab as view and drops column overallStatuses and empty filters', () => {
			const params = toSiteCreationRequestsHttpParams({
				page: 2,
				size: 10,
				sort: [],
				view: 'blocked',
				filters: {
					requestCode: '   ',
					overallStatuses: [OverallStatus.DRAFT],
				},
				filterConditions: [
					{ field: 'overallStatuses', condition: 'equals', operator: 'or' },
				],
			});

			expect(params).toEqual({
				page: 2,
				size: 10,
				sort: [],
				view: 'blocked',
			});
		});

		it('adds a tile completion window beside the view and does not list statuses', () => {
			const params = toSiteCreationRequestsHttpParams({
				page: 0,
				size: 20,
				sort: [],
				view: 'completed',
				filters: { overallStatuses: [OverallStatus.DRAFT] },
				tileFilter: {
					completedFrom: '2026-11-01',
					completedTo: '2026-11-30',
				},
			});

			expect(params).toEqual({
				page: 0,
				size: 20,
				sort: [],
				view: 'completed',
				completedFrom: '2026-11-01',
				completedTo: '2026-11-30',
			});
		});

		it('omits a completion window when the tile dates are empty', () => {
			const params = toSiteCreationRequestsHttpParams({
				page: 0,
				size: 20,
				sort: [],
				view: 'blocked',
				filters: {},
				tileFilter: { completedFrom: null, completedTo: null },
			});

			expect(params).toEqual({
				page: 0,
				size: 20,
				sort: [],
				view: 'blocked',
			});
		});
	});

	describe('toSiteCreationRowDto / toSiteCreationRowsResponse / toStepProgress', () => {
		it('hydrates wire rows with fallbacks and maps the page envelope', () => {
			const response = {
				content: [
					wireRow({
						locationName: 'Fallback Name',
						locationClassification: {
							globalName: 'Class Name',
							siteType2: 'Airport',
						} as never,
						companySelection: {
							company: {
								name: 'ACME Co',
								region: { code: 'EMEA' },
							},
						} as never,
						requesterEmail: 'ada@example.com',
						actionRequired: true,
						availableActions: [RequestAction.CONTINUE],
						daysOpen: 3,
						daysWaiting: 1,
						submittedAt: '2026-01-16T12:00:00.000Z',
						updatedAt: '2026-01-17T08:00:00.000Z',
						processStages: [
							{
								stageKey: 'LM_PROCESS',
								label: 'LM',
								status: StageProgressStatus.COMPLETED,
								startedAt: '2026-01-15T10:00:00.000Z',
								completedAt: '2026-01-16T10:00:00.000Z',
							},
						],
					}),
				],
				filters: undefined as never,
				totalElements: 1,
				number: 0,
				size: 20,
				totalPages: 1,
				last: true,
				first: true,
				numberOfElements: 1,
				empty: false,
			} as SiteCreationTableResponseDTO;

			const page = toSiteCreationRowsResponse(response);
			expect(page.filters).toEqual({
				locationTypes: [],
				companies: [],
				regions: [],
				overallStatuses: [],
			});
			expect(page.content).toHaveLength(1);

			const row = page.content[0];
			expect(row.globalName).toBe('Fallback Name');
			expect(row.locationType).toBe('Airport');
			expect(row.companyName).toBe('ACME Co');
			expect(row.region).toBe('EMEA');
			expect(row.requesterName).toBe('ada@example.com');
			expect(row.requesterEmail).toBe('ada@example.com');
			expect(row.actionRequired).toBe(true);
			expect(row.availableActions).toEqual([RequestAction.CONTINUE]);
			expect(row.daysOpen).toBe(3);
			expect(row.daysWaiting).toBe(1);
			expect(row.submittedAt).toEqual(new Date('2026-01-16T12:00:00.000Z'));
			expect(row.lastUpdatedAt).toEqual(new Date('2026-01-17T08:00:00.000Z'));
			expect(row.lmProcess.requestCode).toBe('REQ-10');
			expect(row.processStages[0]).toEqual({
				stageKey: 'LM_PROCESS',
				label: 'LM',
				status: StageProgressStatus.COMPLETED,
				startedAt: '2026-01-15T10:00:00.000Z',
				completedAt: '2026-01-16T10:00:00.000Z',
			});
		});

		it('prefers explicit scalars and lastUpdatedAt when updatedAt is absent', () => {
			const row = toSiteCreationRowDto(
				wireRow({
					globalName: 'Explicit',
					locationType: 'Mall',
					companyName: 'Beta',
					region: 'APAC',
					requesterName: 'Grace',
					requesterEmail: 'grace@example.com',
					lastUpdatedAt: '2026-02-01T00:00:00.000Z',
					submittedAt: null,
					wizardSteps: [],
				}),
			);

			expect(row.globalName).toBe('Explicit');
			expect(row.locationType).toBe('Mall');
			expect(row.companyName).toBe('Beta');
			expect(row.region).toBe('APAC');
			expect(row.requesterName).toBe('Grace');
			expect(row.lastUpdatedAt).toEqual(new Date('2026-02-01T00:00:00.000Z'));
			expect(row.submittedAt).toBeNull();
			expect(row.actionRequired).toBe(false);
			expect(row.availableActions).toEqual([]);
			expect(row.daysOpen).toBeNull();
			expect(row.processStages).toEqual([]);
		});

		it('normalizes overview company id and fills region from the flat row field', () => {
			const row = toSiteCreationRowDto(
				wireRow({
					region: 'RE1',
					companySelection: {
						company: {
							id: 1 as unknown as string,
							code: '201',
							name: 'WDFG Jersey Ltd',
							group: 'Dufry',
							cfinCode: '2503',
							country: { id: 238, code: 'GB', name: 'United Kingdom' },
							cluster: { id: 1, code: 'CL01', name: 'UK & Germany' },
							businessUnit: { id: 4, code: 'BU33', name: 'Central Europe' },
						},
						country: {
							id: 238,
							name: 'United Kingdom',
							code: 'GB',
							codeIso: 'GBR',
							codeAlternative: 'UNK',
						},
						operation: { id: 24, name: 'Other Sales' },
						branch: { id: 257, name: 'Jersey' },
						backOffice: { id: 206, name: 'Jersey' },
					},
				}),
			);

			expect(row.lmProcess.companySelection?.company.id).toBe('1');
			expect(row.lmProcess.companySelection?.company.region).toEqual({
				id: 0,
				code: 'RE1',
				name: 'RE1',
			});
		});

		it('builds ordered step progress including unknown statuses', () => {
			const row = toSiteCreationRowDto(
				wireRow({
					processStages: [
						{
							stageKey: 'SAP',
							label: 'SAP',
							status: 'WEIRD_STATUS',
						},
						{
							stageKey: 'LM_PROCESS',
							label: 'LM',
							status: StageProgressStatus.IN_PROGRESS,
						},
					],
				}),
			);

			const steps = toStepProgress(row);
			expect(steps).toHaveLength(5);
			expect(steps[0]).toEqual({
				label: STAGE_PROGRESS_LABEL[StageProgressStatus.IN_PROGRESS],
				severity: expect.anything(),
				width: PROGRESS_STEP_WIDTH,
				tooltip: 'LM\nStatus: In Progress',
			});
			expect(steps[2]).toEqual({
				label: 'WEIRD_STATUS',
				severity: expect.anything(),
				width: PROGRESS_STEP_WIDTH,
				tooltip: 'SAP\nStatus: WEIRD_STATUS',
			});
			expect(steps[1].label).toBe(STAGE_PROGRESS_LABEL[StageProgressStatus.NOT_STARTED]);
			expect(steps[1].tooltip).toBe('Profit / Cost Centre\nStatus: Not Started');
		});

		it('lets overview stage detail override row status and builds tooltip lines', () => {
			const row = toSiteCreationRowDto(
				wireRow({
					processStages: [
						{ stageKey: 'SAP', label: 'SAP Site', status: StageProgressStatus.IN_PROGRESS },
						{ stageKey: 'GAMMA', label: 'Gamma Site', status: StageProgressStatus.NOT_STARTED },
						{ stageKey: 'LM_PROCESS', label: 'LM Process', status: StageProgressStatus.IN_PROGRESS },
					],
				}),
			);
			const detail = (overrides: Partial<StageDetailDTO>): StageDetailDTO => {
				const stageKey = overrides.stageKey ?? 'SAP';
				return {
					status: StageProgressStatus.COMPLETED,
					lastActionBy: null,
					lastActionAt: null,
					whoNeedsToAct: null,
					codeOrReference: null,
					snowTicketId: null,
					startedAt: null,
					completedAt: null,
					...overrides,
					stageKey,
					label: overrides.label ?? PROCESS_STAGE_DISPLAY_LABEL[stageKey],
				};
			};
			const overview: SiteCreationOverviewDTO = {
				row,
				stages: [
					detail({
						stageKey: 'SAP',
						lastActionBy: 'ada',
						lastActionAt: '2026-01-02',
						whoNeedsToAct: 'Supervisor',
						codeOrReference: 'SAP-1',
					}),
					detail({ stageKey: 'GAMMA', status: StageProgressStatus.WAITING_FOR_INPUT, lastActionBy: 'bob' }),
					detail({ stageKey: 'DONE', status: StageProgressStatus.BLOCKED, lastActionAt: '2026-02-02' }),
				],
			};

			const steps = toStepProgress(row, overview);

			// SAP: detail status (COMPLETED) wins over row status (IN_PROGRESS)
			expect(steps[2].label).toBe(STAGE_PROGRESS_LABEL[StageProgressStatus.COMPLETED]);
			expect(steps[2].tooltip).toBe(
				[
					'SAP Site',
					'Status: Completed',
					'Last action: ada — 2026-01-02',
					'Needs action: Supervisor',
					'Code / ref: SAP-1',
				].join('\n'),
			);
			expect(steps[3].label).toBe(STAGE_PROGRESS_LABEL[StageProgressStatus.WAITING_FOR_INPUT]);
			expect(steps[3].tooltip).toBe('Gamma Site\nStatus: Waiting for Input\nLast action: bob');
			expect(steps[4].tooltip).toBe('Done\nStatus: Blocked\nLast action: 2026-02-02');
			// No detail for LM_PROCESS: falls back to the row status and process label
			expect(steps[0].label).toBe(STAGE_PROGRESS_LABEL[StageProgressStatus.IN_PROGRESS]);
			expect(steps[0].tooltip).toBe('LM Process\nStatus: In Progress');
		});

		it('tolerates null or stage-less overviews', () => {
			const row = toSiteCreationRowDto(wireRow());
			expect(toStepProgress(row, null)).toHaveLength(5);
			expect(toStepProgress(row, { row, stages: undefined as never })).toHaveLength(5);
		});

		it('prefers updatedAt over lastUpdatedAt and yields null when both are absent', () => {
			const both = toSiteCreationRowDto(
				wireRow({
					updatedAt: '2026-03-01T00:00:00.000Z',
					lastUpdatedAt: '2026-02-01T00:00:00.000Z',
				}),
			);
			expect(both.lastUpdatedAt).toEqual(new Date('2026-03-01T00:00:00.000Z'));
			expect(toSiteCreationRowDto(wireRow()).lastUpdatedAt).toBeNull();
		});

		it('maps returnReason and rejectionReason from the wire row', () => {
			const returned = toSiteCreationRowDto(
				wireRow({
					overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
					returnReason: '  change erp  ',
				}),
			);
			expect(returned.returnReason).toBe('change erp');
			expect(returned.rejectionReason).toBeNull();

			const rejected = toSiteCreationRowDto(
				wireRow({
					overallStatus: OverallStatus.REJECTED,
					rejectionReason: 'duplicate site',
				}),
			);
			expect(rejected.rejectionReason).toBe('duplicate site');
			expect(rejected.returnReason).toBeNull();

			expect(toSiteCreationRowDto(wireRow()).returnReason).toBeNull();
			expect(toSiteCreationRowDto(wireRow()).rejectionReason).toBeNull();
		});

		it('defaults missing content and filters on the response mapper', () => {
			const page = toSiteCreationRowsResponse({
				content: undefined as never,
				filters: {
					locationTypes: ['Airport'],
					companies: ['ACME'],
					regions: ['EMEA'],
					overallStatuses: [OverallStatus.DRAFT],
				},
				totalElements: 0,
				number: 0,
				size: 20,
				totalPages: 0,
				last: true,
				first: true,
				numberOfElements: 0,
				empty: true,
			} as SiteCreationTableResponseDTO);

			expect(page.content).toEqual([]);
			expect(page.filters.locationTypes).toEqual(['Airport']);
		});
	});

	describe('toGridFilterOptions', () => {
		it('maps filter option lists and overall-status labels with fallbacks', () => {
			expect(
				toGridFilterOptions({
					locationTypes: ['Airport'],
					companies: ['ACME'],
					regions: ['EMEA'],
					overallStatuses: [OverallStatus.DRAFT, 'CUSTOM' as OverallStatus],
				}),
			).toEqual({
				locationType: [{ key: 'Airport', label: 'Airport' }],
				companyName: [{ key: 'ACME', label: 'ACME' }],
				region: [{ key: 'EMEA', label: 'EMEA' }],
				overallStatus: [
					{ key: OverallStatus.DRAFT, label: 'Draft' },
					{ key: 'CUSTOM', label: 'CUSTOM' },
				],
			});
		});

		it('tolerates missing overallStatuses', () => {
			expect(
				toGridFilterOptions({
					locationTypes: [],
					companies: [],
					regions: [],
					overallStatuses: undefined as never,
				}).overallStatus,
			).toEqual([]);
		});
	});
});
