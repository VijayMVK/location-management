import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { AccountService } from 'app/core/services/account.service';
import { Observable, of, throwError } from 'rxjs';
import { SiteCreationService } from '../../services';
import { SiteCreationOverviewComponent } from './site-creation-overview.component';

function emptySummary() {
	return {
		tiles: [
			{
				tile: 'ACTIVE',
				count: 1,
				label: null,
				view: 'active',
				completedFrom: null,
				completedTo: null,
			},
		],
		kpis: {
			total: 36,
			completed: 4,
			inProgress: 1,
			rejected: 2,
			averageEndToEndDays: 14,
			stages: [],
			bottleneckStage: null,
		},
	};
}

function monthSummary() {
	return {
		tiles: [
			{
				tile: 'SITE_CREATED_THIS_MONTH',
				count: 4,
				label: 'Site created this month',
				view: 'completed' as const,
				completedFrom: '2026-11-01',
				completedTo: '2026-11-30',
			},
		],
		kpis: {
			total: 36,
			completed: 4,
			inProgress: 1,
			rejected: 2,
			averageEndToEndDays: 1.7,
			stages: [],
			bottleneckStage: null,
		},
	};
}

function emptyPage(number = 0) {
	return {
		content: [],
		filters: {
			locationTypes: [],
			companies: [],
			regions: [],
			overallStatuses: [],
		},
		totalElements: 0,
		number,
		size: 20,
		totalPages: 0,
		last: true,
		first: number === 0,
		numberOfElements: 0,
		empty: true,
	};
}

describe('SiteCreationOverviewComponent', () => {
	let component: SiteCreationOverviewComponent;
	let fixture: ComponentFixture<SiteCreationOverviewComponent>;
	let router: Router;
	let siteCreationService: {
		getSiteCreationRows: jest.Mock;
		getDashboardSummary: jest.Mock;
		setRows: jest.Mock;
	};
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

	beforeEach(async () => {
		siteCreationService = {
			getSiteCreationRows: jest.fn((query: { page?: number }) => of(emptyPage(query?.page ?? 0))),
			getDashboardSummary: jest.fn(() => of(emptySummary())),
			setRows: jest.fn(),
		};

		await TestBed.configureTestingModule({
			imports: [SiteCreationOverviewComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideRouter([]),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{ provide: SiteCreationService, useValue: siteCreationService },
				{
					provide: AccountService,
					useValue: { hasAnyAuthority: () => true },
				},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationOverviewComponent);
		component = fixture.componentInstance;
		router = TestBed.inject(Router);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
		expect(component.canEditSiteRequests).toBe(true);
	});

	it('opens new and edit requests as child routes of the overview', () => {
		const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
		const route = TestBed.inject(ActivatedRoute);

		component.newSiteRequest();
		expect(navigate).toHaveBeenCalledWith(['new'], { relativeTo: route });

		component.editSiteRequest('REQ-22');
		expect(navigate).toHaveBeenCalledWith(['edit', 'REQ-22'], { relativeTo: route });
	});

	it('does not open the editor for users without edit authority', () => {
		jest.spyOn(TestBed.inject(AccountService), 'hasAnyAuthority').mockReturnValue(false);
		const readOnlyFixture = TestBed.createComponent(SiteCreationOverviewComponent);
		const navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
		readOnlyFixture.componentInstance.newSiteRequest();
		readOnlyFixture.componentInstance.editSiteRequest('REQ-22');
		expect(navigate).not.toHaveBeenCalled();
		readOnlyFixture.destroy();
	});

	it('maps tabs, resets page, loads rows, and refreshes', fakeAsync(() => {
		siteCreationService.getSiteCreationRows.mockClear();

		component.queryRows({
			page: 3,
			size: 20,
			sort: [],
			filters: {},
			filterConditions: [],
		});
		tick();
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({ page: 3, view: 'all' }),
		);

		component.selectTab('blocked-fill');
		tick();
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({ page: 0, view: 'blocked' }),
		);

		component.selectTab('unknown-tab');
		tick();
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({ view: 'all' }),
		);

		const callsBeforeRefresh = siteCreationService.getSiteCreationRows.mock.calls.length;
		const summaryCallsBeforeRefresh = siteCreationService.getDashboardSummary.mock.calls.length;
		component.refreshRows();
		tick();
		expect(siteCreationService.getSiteCreationRows.mock.calls.length).toBeGreaterThan(callsBeforeRefresh);
		expect(siteCreationService.getDashboardSummary.mock.calls).toHaveLength(summaryCallsBeforeRefresh + 1);
	}));

	it('applies a tile filter on the request list and clears it when a tab is chosen', fakeAsync(() => {
		component.queryRows({
			page: 3,
			size: 20,
			sort: [],
			filters: {},
			filterConditions: [],
		});
		tick();

		component.selectTile({
			key: 'SITE_CREATED_THIS_MONTH',
			label: 'Site created this month',
			count: 4,
			unit: 'REQUESTS',
			view: 'completed',
			completedFrom: '2026-11-01',
			completedTo: '2026-11-30',
		});
		tick();

		fixture.detectChanges();
		fixture.detectChanges();
		expect(component.selectedTileKey()).toBe('SITE_CREATED_THIS_MONTH');
		expect(component.activeTabId()).toBe('completed-fill');
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({
				page: 0,
				view: 'completed',
				tileFilter: {
					completedFrom: '2026-11-01',
					completedTo: '2026-11-30',
				},
			}),
		);
		const selectedLabel = fixture.debugElement
			.query(By.css('av-tab-item.av-tab-item--selected'))
			.nativeElement.textContent.trim();
		expect(selectedLabel).toBe('Completed');

		component.selectTab('blocked-fill');
		fixture.detectChanges();
		tick();
		expect(component.selectedTileKey()).toBeNull();
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({ page: 0, view: 'blocked', tileFilter: null }),
		);
	}));

	it('applies the completion window when the summary arrives after the completed tab is chosen', fakeAsync(() => {
		fixture.destroy();
		let emitSummary: (value: ReturnType<typeof monthSummary>) => void = () => undefined;
		siteCreationService.getDashboardSummary.mockReturnValue(
			new Observable(subscriber => {
				emitSummary = value => {
					subscriber.next(value);
					subscriber.complete();
				};
			}),
		);
		fixture = TestBed.createComponent(SiteCreationOverviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		tick();

		component.queryRows({
			page: 2,
			size: 20,
			sort: [],
			filters: {},
			filterConditions: [],
		});
		tick();
		component.selectTab('completed-fill');
		tick();
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({ page: 0, view: 'completed', tileFilter: null }),
		);

		emitSummary(monthSummary());
		tick();
		expect(component.selectedTileKey()).toBe('SITE_CREATED_THIS_MONTH');
		expect(siteCreationService.getSiteCreationRows).toHaveBeenCalledWith(
			expect.objectContaining({
				page: 0,
				view: 'completed',
				tileFilter: {
					completedFrom: '2026-11-01',
					completedTo: '2026-11-30',
				},
			}),
		);
	}));

	it('records a summary failure and retries', fakeAsync(() => {
		siteCreationService.getDashboardSummary.mockReturnValue(throwError(() => new Error('down')));
		component.loadSummary();
		tick();
		fixture.detectChanges();

		expect(component.summaryFailed()).toBe(true);
		expect(component.dashboardSummary()).toBeNull();
		expect(fixture.nativeElement.textContent).toContain('Operational summary could not be loaded.');

		siteCreationService.getDashboardSummary.mockReturnValue(of(emptySummary()));
		component.loadSummary();
		tick();
		fixture.detectChanges();

		expect(component.summaryFailed()).toBe(false);
		expect(component.dashboardSummary()?.counts[0].label).toBe('Total requests');
	}));
});
