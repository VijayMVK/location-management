import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { AccountService } from 'app/core/services/account.service';
import { SiteCreationRequest } from '../../site-creation-edit/models';
import { SiteCreationService } from '../../../services';
import { OverallStatus, RequestAction, siteCreationGridColumns, StageProgressStatus } from './constants';
import { SiteCreationRow, SiteCreationRowsResponseDTO } from './models';
import { SiteCreationGridComponent } from './site-creation-grid.component';

function dtoRow(overrides: Partial<SiteCreationRowsResponseDTO['content'][number]> = {}) {
	return {
		requestId: 1,
		requestCode: 'REQ-1',
		lmProcess: new SiteCreationRequest(),
		globalName: 'Shop',
		locationType: 'Airport',
		companyName: 'ACME',
		region: 'EMEA',
		requesterName: 'Ada',
		requesterEmail: 'ada@example.com',
		overallStatus: OverallStatus.DRAFT,
		returnReason: null,
		rejectionReason: null,
		processStages: [],
		actionRequired: true,
		availableActions: [] as RequestAction[],
		daysOpen: 1,
		daysWaiting: null,
		submittedAt: null,
		createdAt: new Date('2026-01-01T00:00:00.000Z'),
		lastUpdatedAt: null,
		...overrides,
	};
}

function installResizeObserverStub(): void {
	const resizeObserverDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');

	beforeAll(() => {
		Object.defineProperty(globalThis, 'ResizeObserver', {
			configurable: true,
			value: jest.fn().mockImplementation(() => ({
				observe: jest.fn(),
				unobserve: jest.fn(),
				disconnect: jest.fn(),
			})),
		});
	});

	afterAll(() => {
		if (resizeObserverDescriptor) {
			Object.defineProperty(globalThis, 'ResizeObserver', resizeObserverDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'ResizeObserver');
		}
	});
}

describe('SiteCreationGridComponent', () => {
	let fixture: ComponentFixture<SiteCreationGridComponent>;
	let component: SiteCreationGridComponent;
	let siteCreationService: SiteCreationService;
	installResizeObserverStub();

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationGridComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{
					provide: AccountService,
					useValue: { hasAnyAuthority: () => false },
				},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationGridComponent);
		component = fixture.componentInstance;
		siteCreationService = TestBed.inject(SiteCreationService);
		fixture.detectChanges();
	});

	it('creates with requester columns omitted for non-supervisors', () => {
		expect(component).toBeTruthy();
		expect(component.columns).toEqual(siteCreationGridColumns(false));
	});

	it('hydrates rows on page input and emits lazy-load queries', () => {
		const setRows = jest.spyOn(siteCreationService, 'setRows');
		const page = {
			content: [dtoRow({ availableActions: [RequestAction.CONTINUE] })],
			filters: {
				locationTypes: ['Airport'],
				companies: ['ACME'],
				regions: ['EMEA'],
				overallStatuses: [OverallStatus.DRAFT],
			},
			totalElements: 1,
			number: 2,
			size: 20,
			totalPages: 1,
			last: true,
			first: false,
			numberOfElements: 1,
			empty: false,
		} as SiteCreationRowsResponseDTO;

		component.siteCreationRowsPage = page;
		component.ngOnChanges({
			siteCreationRowsPage: new SimpleChange(null, page, true),
		});

		expect(component.data).toHaveLength(1);
		expect(component.data[0].requestCode).toBe('REQ-1');
		expect(component.data[0].children[0].requestCode).toBe('REQ-1-DETAILS');
		expect(component.filterOptions.locationType).toEqual([{ key: 'Airport', label: 'Airport' }]);
		expect(component.totalRecords).toBe(1);
		expect(component.pageIndex()).toBe(2);
		expect(setRows).toHaveBeenCalledWith(component.data);

		const emit = jest.spyOn(component.queryChange, 'emit');
		component.onLazyLoad({
			pageIndex: 0,
			pageSize: 20,
			sorting: { field: 'requestCode', order: 'asc' },
			filters: [],
			groupBy: [],
		});
		expect(emit).toHaveBeenCalledWith(
			expect.objectContaining({
				page: 0,
				size: 20,
				sort: ['requestCode,asc'],
			}),
		);
	});

	it('throws when a page row is missing requestCode', () => {
		const page = {
			content: [dtoRow({ requestCode: '' })],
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
			last: true,
			first: true,
			numberOfElements: 1,
			empty: false,
		} as SiteCreationRowsResponseDTO;
		component.siteCreationRowsPage = page;
		expect(() =>
			component.ngOnChanges({
				siteCreationRowsPage: new SimpleChange(null, page, true),
			}),
		).toThrow('A saved site creation row must have a request id');
	});

	it('evaluates canEdit and cellValueIsDefined branches', () => {
		const continueRow = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: [RequestAction.CONTINUE],
		});
		const returnedRow = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: [],
			overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
			actionRequired: false,
		});
		const returnedForRequester = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: [],
			overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
			actionRequired: true,
		});
		const draftRow = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: [],
			overallStatus: OverallStatus.DRAFT,
			actionRequired: true,
		});
		const draftWithoutAction = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: undefined,
			overallStatus: OverallStatus.DRAFT,
			actionRequired: false,
		});
		const lockedRow = Object.assign(new SiteCreationRow(dtoRow()), {
			availableActions: [],
			overallStatus: OverallStatus.REJECTED,
			actionRequired: false,
		});

		expect(component.canEdit(continueRow)).toBe(true);
		expect(component.canEdit(returnedRow)).toBe(false);
		expect(component.canEdit(returnedForRequester)).toBe(true);
		expect(component.canEdit(draftRow)).toBe(true);
		expect(component.canEdit(draftWithoutAction)).toBe(false);
		expect(component.canEdit(lockedRow)).toBe(false);
		expect(component.cellValueIsDefined(component.columns[0], draftRow, 'x')).toBe(true);
		expect(component.cellValueIsDefined(component.columns[0], draftRow, null)).toBe(false);
		expect(component.cellValueIsDefined(component.columns[0], draftRow, undefined)).toBe(false);
	});

	it('toggles a row and queues height recalculation', () => {
		const rowElement = document.createElement('div');
		const querySelector = jest.fn().mockReturnValue(rowElement);
		(component as unknown as { elementRef: { nativeElement: unknown } }).elementRef = {
			nativeElement: {
				querySelectorAll: jest.fn().mockReturnValue([]),
				querySelector,
			},
		};

		const toggle = jest.fn();
		const next = jest.spyOn(component.recalculateHeight$, 'next');
		const gridRef = (component as unknown as { gridRef: { expandedKeys: { (): Set<unknown> } } }).gridRef;
		component.data = [
			Object.assign(new SiteCreationRow(dtoRow()), { requestCode: 'REQ-1' }),
			Object.assign(new SiteCreationRow(dtoRow({ requestId: 2 })), { requestCode: 'REQ-2' }),
		];

		component.rowToggled(component.data[0], toggle);
		expect(querySelector).toHaveBeenCalledWith('#grid-row-REQ-1');
		expect([...component.expandedKeys()]).toEqual(['REQ-1']);
		expect([...gridRef.expandedKeys()]).toEqual(['REQ-1']);
		expect(next).toHaveBeenCalledWith({ rowElement });

		// accordion: opening another row replaces the open one
		component.rowToggled(component.data[1], toggle);
		expect([...component.expandedKeys()]).toEqual(['REQ-2']);
		expect([...gridRef.expandedKeys()]).toEqual(['REQ-2']);

		// toggling the open row collapses it
		component.rowToggled(component.data[1], toggle);
		expect(component.expandedKeys().size).toBe(0);
		expect(gridRef.expandedKeys().size).toBe(0);

		// the component manages expandedKeys itself and never calls the library toggle
		expect(toggle).not.toHaveBeenCalled();
	});

	it('recalculates grid height and scrolls to the expanded row', async () => {
		const bodyViewport = document.createElement('div');
		jest.spyOn(bodyViewport, 'getBoundingClientRect').mockReturnValue({
			height: 250,
		} as DOMRect);
		const scrollAnchor = document.createElement('div');
		scrollAnchor.className = 'scroll-anchor';
		scrollAnchor.scrollIntoView = jest.fn();
		const sibling = document.createElement('div');
		sibling.appendChild(scrollAnchor);
		const rowElement = document.createElement('div');
		Object.defineProperty(rowElement, 'nextElementSibling', {
			configurable: true,
			get: () => sibling,
		});

		const nativeElement = (
			component as unknown as { elementRef: { nativeElement: HTMLElement } }
		).elementRef.nativeElement;
		jest
			.spyOn(nativeElement, 'querySelectorAll')
			.mockReturnValue([
				document.createElement('div'),
				bodyViewport,
			] as unknown as NodeListOf<HTMLElement>);

		component.data = [Object.assign(new SiteCreationRow(dtoRow()), { requestCode: 'REQ-1' })];
		// Let any AfterViewInit / filter-effect null emissions settle first.
		await new Promise(resolve => setTimeout(resolve, 50));
		(scrollAnchor.scrollIntoView as jest.Mock).mockClear();

		component.recalculateHeight$.next({ rowElement });
		await new Promise(resolve => setTimeout(resolve, 80));
		expect(component.gridHeight()).toBe('250px');
		expect(scrollAnchor.scrollIntoView).toHaveBeenCalledWith({
			behavior: 'smooth',
			block: 'nearest',
		});

		component.data = [];
		jest.spyOn(bodyViewport, 'getBoundingClientRect').mockReturnValue({
			height: 0,
		} as DOMRect);
		component.recalculateHeight$.next(null);
		await new Promise(resolve => setTimeout(resolve, 80));
		expect(component.gridHeight()).toBe('200px');
	});

	describe('with a hydrated page', () => {
		function loadPage(rows = [dtoRow()]) {
			const page = {
				content: rows,
				filters: { locationTypes: [], companies: [], regions: [], overallStatuses: [] },
				totalElements: rows.length,
				number: 0,
				size: 20,
				totalPages: 1,
				last: true,
				first: true,
				numberOfElements: rows.length,
				empty: false,
			} as SiteCreationRowsResponseDTO;
			component.siteCreationRowsPage = page;
			component.ngOnChanges({ siteCreationRowsPage: new SimpleChange(null, page, false) });
			return page;
		}

		it('ignores ngOnChanges when the page is falsy', () => {
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			component.data = [];
			component.siteCreationRowsPage = null;
			component.ngOnChanges({ siteCreationRowsPage: new SimpleChange(undefined, null, false) });

			expect(component.data).toEqual([]);
			expect(component.totalRecords).toBe(0);
			expect(setRows).not.toHaveBeenCalled();
		});

		it('ignores ngOnChanges for unrelated inputs', () => {
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			component.ngOnChanges({ other: new SimpleChange(null, 1, false) });
			expect(setRows).not.toHaveBeenCalled();
		});

		it('resets expandedKeys when a new page arrives', () => {
			component.expandedKeys.set(new Set(['REQ-1']));
			loadPage();
			expect(component.expandedKeys().size).toBe(0);
		});

		it('builds grid rows using the cached overview for step progress', () => {
			const getCached = jest.spyOn(siteCreationService, 'getCachedOverview').mockReturnValue({
				row: dtoRow() as never,
				stages: [
					{
						stageKey: 'LM_PROCESS',
						label: 'LM Process',
						status: StageProgressStatus.COMPLETED,
						lastActionBy: 'ada',
						lastActionAt: null,
						whoNeedsToAct: null,
						codeOrReference: null,
						snowTicketId: null,
						startedAt: null,
						completedAt: null,
					},
				],
			});

			loadPage();

			expect(getCached).toHaveBeenCalledWith('REQ-1');
			expect(component.data[0].stepProgress[0].label).toBe('Completed');
			expect(component.data[0].stepProgress[0].tooltip).toContain('Last action: ada');
		});

		it('replaces a row by requestId on drill-in refresh and emits decisionCompleted', () => {
			loadPage([dtoRow(), dtoRow({ requestId: 2, requestCode: 'REQ-2' })]);
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			const emit = jest.spyOn(component.decisionCompleted, 'emit');
			const before = component.data;

			component.onDrillInRowRefreshed(
				dtoRow({ requestId: 2, requestCode: 'REQ-2', overallStatus: OverallStatus.PENDING_APPROVAL }),
			);

			expect(component.data).not.toBe(before);
			expect(component.data).toHaveLength(2);
			expect(component.data[0]).toBe(before[0]);
			expect(component.data[1].overallStatus).toBe(OverallStatus.PENDING_APPROVAL);
			expect(component.data[1].children[0].requestCode).toBe('REQ-2-DETAILS');
			expect(setRows).toHaveBeenCalledWith(component.data);
			expect(emit).toHaveBeenCalledTimes(1);
		});

		it('does not replace anything for an unknown requestId but still emits decisionCompleted', () => {
			loadPage();
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			const emit = jest.spyOn(component.decisionCompleted, 'emit');
			const before = component.data;

			component.onDrillInRowRefreshed(dtoRow({ requestId: 999, requestCode: 'REQ-999' }));

			expect(component.data).toBe(before);
			expect(setRows).not.toHaveBeenCalled();
			expect(emit).toHaveBeenCalledTimes(1);
		});

		it('updates step progress when an overview loads', () => {
			loadPage();
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			const current = component.data[0];

			component.onOverviewLoaded({
				row: dtoRow() as never,
				stages: [
					{
						stageKey: 'SAP',
						label: 'SAP Site',
						status: StageProgressStatus.BLOCKED,
						lastActionBy: null,
						lastActionAt: null,
						whoNeedsToAct: 'Admin',
						codeOrReference: null,
						snowTicketId: null,
						startedAt: null,
						completedAt: null,
					},
				],
			});

			const updated = component.data[0];
			expect(updated).not.toBe(current);
			expect(updated).toBeInstanceOf(SiteCreationRow);
			expect(updated.children).toBe(current.children);
			expect(updated.stepProgress[2].label).toBe('Blocked');
			expect(updated.stepProgress[2].tooltip).toContain('Needs action: Admin');
			expect(setRows).toHaveBeenCalledWith(component.data);
		});

		it('ignores an overview for an unknown request code', () => {
			loadPage();
			const setRows = jest.spyOn(siteCreationService, 'setRows');
			const before = component.data;

			component.onOverviewLoaded({
				row: dtoRow({ requestCode: 'REQ-UNKNOWN' }) as never,
				stages: [],
			});

			expect(component.data).toBe(before);
			expect(setRows).not.toHaveBeenCalled();
		});
	});
});

describe('SiteCreationGridComponent as supervisor', () => {
	installResizeObserverStub();

	it('shows supervisor columns when the user has supervisor/admin authority', async () => {
		const hasAnyAuthority = jest.fn().mockReturnValue(true);
		await TestBed.configureTestingModule({
			imports: [SiteCreationGridComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{ provide: AccountService, useValue: { hasAnyAuthority } },
			],
		}).compileComponents();

		const fixture = TestBed.createComponent(SiteCreationGridComponent);
		fixture.detectChanges();
		const component = fixture.componentInstance;

		expect(hasAnyAuthority).toHaveBeenCalled();
		expect(component.isSupervisorOrAdmin).toBe(true);
		expect(component.columns).toEqual(siteCreationGridColumns(true));
		expect(component.columns.some(column => column.field === 'requesterName')).toBe(true);

		const page = {
			content: [dtoRow()],
			filters: { locationTypes: [], companies: [], regions: [], overallStatuses: [] },
			totalElements: 1,
			number: 0,
			size: 20,
			totalPages: 1,
		} as unknown as SiteCreationRowsResponseDTO;
		component.siteCreationRowsPage = page;
		component.ngOnChanges({ siteCreationRowsPage: new SimpleChange(null, page, false) });
		expect(component.columns).toEqual(siteCreationGridColumns(true));
	});
});

describe('siteCreationGridColumns', () => {
	it('inserts supervisor columns and optionally the actions column', () => {
		const base = siteCreationGridColumns(false);
		const supervisor = siteCreationGridColumns(true);
		const withActions = siteCreationGridColumns(true, true);

		expect(base.some(column => column.field === 'requesterName')).toBe(false);
		expect(supervisor.some(column => column.field === 'requesterName')).toBe(true);
		expect(supervisor.some(column => column.field === 'daysOpen')).toBe(true);
		expect(withActions[0].field).toBe('availableActions');
	});
});
