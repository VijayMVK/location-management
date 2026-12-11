import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { PageHeader } from '@avolta-ag/ng-library/components/page-header';
import { AccountService } from 'app/core/services/account.service';
import { SITE_CREATION_EDIT_ROLES } from 'app/shared/constants/user-types.constants';
import { catchError, distinctUntilChanged, filter, finalize, map, of, switchMap, tap } from 'rxjs';
import { SiteCreationService } from '../../services';
import { SiteCreationDashboardSummaryComponent } from './site-creation-dashboard-summary/site-creation-dashboard-summary.component';
import {
	tabIdForDashboardTile,
	toDashboardSummaryView,
	toRequestListFilters,
} from './site-creation-dashboard-summary/site-creation-dashboard-summary.mapper';
import {
	DashboardSummaryView,
	DashboardTileView,
} from './site-creation-dashboard-summary/site-creation-dashboard-summary.model';
import {
	SiteCreationOverviewView,
	SiteCreationRowsGridQuery,
	SiteCreationRowsQuery,
	SiteCreationTileFilter,
} from './site-creation-grid/models';
import { SiteCreationGridComponent } from './site-creation-grid/site-creation-grid.component';

const TAB_VIEW: Record<string, SiteCreationOverviewView> = {
	'overview-fill': 'active',
	'details-fill': 'pending-approval',
	'blocked-fill': 'blocked',
	'completed-fill': 'completed',
	'rejected-fill': 'rejected',
	'all-fill': 'all',
};

@Component({
	selector: 'jhi-site-creation-overview',
	templateUrl: './site-creation-overview.component.html',
	styleUrls: ['./site-creation-overview.component.scss'],
	imports: [
		PageHeader,
		Icon,
		Button,
		SiteCreationGridComponent,
		SiteCreationDashboardSummaryComponent,
		RouterOutlet,
	],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationOverviewComponent {
	@HostBinding('class') class = 'site-creation-overview';
	private readonly router = inject(Router);
	private readonly route = inject(ActivatedRoute);
	private readonly siteCreationService = inject(SiteCreationService);

	private readonly selectedView = signal<SiteCreationOverviewView>('all');
	readonly activeTabId = signal('all-fill');
	private readonly tileFilter = signal<SiteCreationTileFilter | null>(null);
	private readonly summaryRefresh = signal(0);
	/** Avoids reading `dashboardSummary` while that signal is still being created. */
	private summaryHasValue = false;
	/** `null` until the grid emits its first lazy-load event. */
	private readonly gridQuery = signal<SiteCreationRowsGridQuery | null>(null);
	/** Bumped after Approve / Reject / Return so the current page reloads. */
	private readonly refreshTick = signal(0);
	private readonly rowsQuery = computed<(SiteCreationRowsQuery & { refreshTick: number }) | null>(() => {
		const gridQuery = this.gridQuery();
		return (
			gridQuery && {
				...gridQuery,
				view: this.selectedView(),
				tileFilter: this.tileFilter(),
				refreshTick: this.refreshTick(),
			}
		);
	});
	readonly canEditSiteRequests = inject(AccountService).hasAnyAuthority(SITE_CREATION_EDIT_ROLES);

	/** True while `GET …/requests-dashboard` is in flight (drives av-grid loading). */
	readonly rowsLoading = signal(true);
	/** True while the summary strip has nothing to show yet. */
	readonly summaryLoading = signal(true);
	readonly summaryFailed = signal(false);
	readonly selectedTileKey = signal<string | null>(null);

	readonly dashboardSummary = toSignal(
		toObservable(this.summaryRefresh).pipe(
			tap(() => {
				this.summaryFailed.set(false);
				if (!this.summaryHasValue) {
					this.summaryLoading.set(true);
				}
			}),
			switchMap(refreshId =>
				this.siteCreationService.getDashboardSummary().pipe(
					map(summary => {
						const view = toDashboardSummaryView(summary);
						this.summaryHasValue = true;
						this.reconcileSelectedTile(view);
						return view;
					}),
					catchError(() => {
						this.summaryHasValue = false;
						this.summaryFailed.set(true);
						return of(null);
					}),
					finalize(() => {
						if (this.summaryRefresh() === refreshId) {
							this.summaryLoading.set(false);
						}
					}),
				),
			),
		),
		{ initialValue: null },
	);

	/** All uses the KPI total. The other filters use the matching tile count and label. */
	readonly requestListFilters = computed(() => toRequestListFilters(this.dashboardSummary()));

	readonly siteCreationRowsPage = toSignal(
		toObservable(this.rowsQuery).pipe(
			filter((query): query is SiteCreationRowsQuery & { refreshTick: number } => query !== null),
			// The grid re-emits when its page index is synced from the response; skip identical queries.
			distinctUntilChanged((previous, current) => JSON.stringify(previous) === JSON.stringify(current)),
			tap(() => this.rowsLoading.set(true)),
			switchMap(({ refreshTick: _refreshTick, ...query }) =>
				this.siteCreationService.getSiteCreationRows(query).pipe(
					catchError(() => of(null)),
					finalize(() => this.rowsLoading.set(false)),
				),
			),
		),
		{ initialValue: null },
	);

	/** Opens a new request in the modal without leaving the overview. */
	newSiteRequest(): void {
		if (this.canEditSiteRequests) {
			void this.router.navigate(['new'], { relativeTo: this.route });
		}
	}

	/** Opens the saved request's routed modal over the overview. */
	editSiteRequest(requestCode: string): void {
		if (this.canEditSiteRequests) {
			void this.router.navigate(['edit', requestCode], { relativeTo: this.route });
		}
	}

	selectTab(tabId: string): void {
		const tile =
			this.dashboardSummary()?.tiles.find(item => tabIdForDashboardTile(item) === tabId) ?? null;
		const hasWindow = !!(tile?.completedFrom || tile?.completedTo);
		this.selectedTileKey.set(tile?.key ?? null);
		this.tileFilter.set(
			hasWindow && tile ? { completedFrom: tile.completedFrom, completedTo: tile.completedTo } : null,
		);
		this.activeTabId.set(tabId);
		this.selectedView.set(tile?.view ?? TAB_VIEW[tabId] ?? 'all');
		this.gridQuery.update(query => query && { ...query, page: 0 });
	}

	/** Replay the tile filter on the request list and highlight the matching tab. */
	selectTile(tile: DashboardTileView): void {
		const tabId = tabIdForDashboardTile(tile);
		const hasWindow = !!(tile.completedFrom || tile.completedTo);
		this.selectedTileKey.set(tile.key);
		this.tileFilter.set(
			hasWindow ? { completedFrom: tile.completedFrom, completedTo: tile.completedTo } : null,
		);
		this.activeTabId.set(tabId);
		this.selectedView.set(tile.view);
		this.gridQuery.update(query => query && { ...query, page: 0 });
	}

	loadSummary(): void {
		this.summaryRefresh.update(tick => tick + 1);
	}

	/**
	 * A tab chosen before the summary returns has no tile yet, so its completion
	 * window is applied once the matching tile arrives.
	 */
	private reconcileSelectedTile(view: DashboardSummaryView): void {
		const tile = view.tiles.find(item => tabIdForDashboardTile(item) === this.activeTabId()) ?? null;
		const nextFilter: SiteCreationTileFilter | null =
			tile && (tile.completedFrom || tile.completedTo)
				? { completedFrom: tile.completedFrom, completedTo: tile.completedTo }
				: null;
		const current = this.tileFilter();
		const filterChanged =
			(current == null) !== (nextFilter == null) ||
			current?.completedFrom !== nextFilter?.completedFrom ||
			current?.completedTo !== nextFilter?.completedTo;

		this.selectedTileKey.set(tile?.key ?? null);
		if (!filterChanged) {
			return;
		}
		this.tileFilter.set(nextFilter);
		this.gridQuery.update(query => query && { ...query, page: 0 });
	}

	queryRows(query: SiteCreationRowsGridQuery): void {
		this.gridQuery.set(query);
	}

	refreshRows(): void {
		this.refreshTick.update(tick => tick + 1);
		this.loadSummary();
	}
}
