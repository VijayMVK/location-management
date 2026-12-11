import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	effect,
	ElementRef,
	EventEmitter,
	HostBinding,
	inject,
	Injector,
	Input,
	input,
	AfterViewInit,
	OnChanges,
	Output,
	signal,
	SimpleChanges,
	ViewChild,
	ViewEncapsulation,
	WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Button } from '@avolta-ag/ng-library/components/button';
import {
	Grid,
	GridBodyCell,
	GridBodyRow,
	GridEmptyColumn,
	GridExpandRow,
	GridModule,
	GridRowIndentation,
	GridSelectRow,
	IGridColumn,
	IGridFilterOptionsMap,
	IGridLazyLoadEvent,
} from '@avolta-ag/ng-library/components/grid';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { debounceTime, Subject, tap } from 'rxjs';
import {
	HEADER_STEPS,
	siteCreationGridColumns,
	toGridFilterOptions,
	toSiteCreationRowsGridQuery,
	toStepProgress,
} from '.';
import { SiteCreationOverviewDTO, SiteCreationRowDTO } from '../models';
import { canEditSiteCreationRequest } from '../../../site-creation-edit-access';
import { SiteCreationService } from '../../../services';
import { SiteCreationDetailsComponent } from '../../site-creation-details/site-creation-details.component';
import { RequestListFilter } from '../site-creation-dashboard-summary/site-creation-dashboard-summary.model';
import { SiteCreationOperationalTabsComponent } from '../site-creation-operational-tabs.component';
import { DashboardProgressTagComponent } from '../dashboard-progress-tag/dashboard-progress-tag.component';
import { IProgressStep } from '../progress-cell';
import { ProgressCellComponent } from '../progress-cell/progress-cell.component';
import { SiteCreationRow, SiteCreationRowsGridQuery, SiteCreationRowsResponseDTO } from './models';

interface IRecalculateHeightPayload {
	rowElement: HTMLElement;
}

@Component({
	selector: 'app-site-creation-grid',
	standalone: true,
	imports: [
		GridModule,
		GridSelectRow,
		GridRowIndentation,
		GridExpandRow,
		GridBodyCell,
		GridEmptyColumn,
		GridBodyRow,
		Button,
		ProgressCellComponent,
		SiteCreationDetailsComponent,
		DashboardProgressTagComponent,
		SiteCreationOperationalTabsComponent,
	],
	templateUrl: './site-creation-grid.component.html',
	styleUrl: './site-creation-grid.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationGridComponent implements OnChanges, AfterViewInit {
	@HostBinding('class') class = 'site-creation-grid';
	@ViewChild(Grid)
	private readonly gridRef!: Grid<SiteCreationRow>;

	private readonly elementRef: ElementRef<HTMLElement> = inject(ElementRef);
	private readonly injector = inject(Injector);
	private readonly cdr = inject(ChangeDetectorRef);
	private readonly accountService = inject(AccountService);
	readonly gridHeight: WritableSignal<string> = signal<string>('200px');
	readonly expandedKeys: WritableSignal<Set<string | number>> = signal<Set<string | number>>(new Set());

	private readonly siteCreationService = inject(SiteCreationService);

	readonly isSupervisorOrAdmin = this.accountService.hasAnyAuthority([
		USER_ROLE_TYPES.LOCATION_SUPERVISOR,
		USER_ROLE_TYPES.ROLE_ADMIN,
	]);

	columns: IGridColumn<SiteCreationRow>[] = siteCreationGridColumns(this.isSupervisorOrAdmin);
	data: SiteCreationRow[] = [];
	/** Multi-select filter options; sent by the backend with every page. */
	filterOptions: IGridFilterOptionsMap = {};
	totalRecords = 0;
	readonly pageIndex = signal(0);

	readonly steps = input<IProgressStep[]>(HEADER_STEPS);
	/** Parent sets while `GET …/requests-dashboard` is in flight; bound to av-grid loading. */
	readonly loading = input(true);
	/** Request-list filter highlighted in the toolbar (All, Active, …). */
	readonly selectedTabId = input('all-fill');
	/** Filter labels and tile counts shown beside Settings. */
	readonly listFilters = input<RequestListFilter[] | null>(null);

	/** `null` until the parent's first query returns. */
	@Input() siteCreationRowsPage: SiteCreationRowsResponseDTO | null = null;

	@Output() editSiteRequest = new EventEmitter<string>();
	/** Emitted on every page, sort or filter change; the parent queries the backend and feeds `siteCreationRowsPage`. */
	@Output() queryChange = new EventEmitter<SiteCreationRowsGridQuery>();
	/** Emitted after Approve / Reject / Return so the parent can re-fetch the current page. */
	@Output() decisionCompleted = new EventEmitter<void>();
	/** Request-list filter chosen in the toolbar. */
	@Output() selectedTabChange = new EventEmitter<string>();

	/** Keeps an empty body tall enough to show the no-data message (not a collapsed hairline). */
	private static readonly EMPTY_BODY_MIN_HEIGHT_PX = 200;
	private static readonly BODY_MIN_HEIGHT_PX = 100;

	readonly recalculateHeight$ = new Subject<IRecalculateHeightPayload | null | undefined>();

	constructor() {
		this.recalculateHeight$
			.pipe(
				debounceTime(18),
				tap(() => {
					const containerElements =
						this.elementRef.nativeElement.querySelectorAll<HTMLElement>(
							'.av-grid-viewport-content',
						);

					const bodyViewportContentEl = containerElements[1];
					const contentHeight = bodyViewportContentEl?.getBoundingClientRect().height ?? 0;
					const minHeight =
						this.data.length === 0
							? SiteCreationGridComponent.EMPTY_BODY_MIN_HEIGHT_PX
							: SiteCreationGridComponent.BODY_MIN_HEIGHT_PX;
					this.gridHeight.set(`${Math.max(contentHeight, minHeight)}px`);
				}),
				debounceTime(18),
				tap(payload => {
					if (!payload) return;

					const siblingElement = payload.rowElement.nextElementSibling as HTMLElement | null;
					const scrollAnchorElement = siblingElement?.querySelector<HTMLElement>('.scroll-anchor');
					scrollAnchorElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
				}),
				takeUntilDestroyed(),
			)
			.subscribe();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['siteCreationRowsPage'] && this.siteCreationRowsPage) {
			const page = this.siteCreationRowsPage;
			this.data = page.content.map(row => this.toGridRow(row));
			this.filterOptions = toGridFilterOptions(page.filters);
			this.totalRecords = page.totalElements;
			// The backend may return a different page than requested, e.g. page 0 after a tab change.
			this.pageIndex.set(page.number);
			this.siteCreationService.setRows(this.data);
			this.columns = siteCreationGridColumns(this.isSupervisorOrAdmin);
			this.expandedKeys.set(new Set());
			this.gridRef?.expandedKeys.set(new Set());
			this.recalculateHeight$.next(null);
		}
	}

	ngAfterViewInit(): void {
		effect(
			() => {
				this.gridRef.activeFilters();
				this.recalculateHeight$.next(null);
			},
			{ injector: this.injector },
		);

		this.recalculateHeight$.next(null);
	}

	onLazyLoad(event: IGridLazyLoadEvent<SiteCreationRow>): void {
		this.queryChange.emit(toSiteCreationRowsGridQuery(event));
	}

	canEdit(row: SiteCreationRow): boolean {
		return canEditSiteCreationRequest(row);
	}

	cellValueIsDefined(_column: IGridColumn<SiteCreationRow>, _row: SiteCreationRow, value: unknown): boolean {
		return value !== null && value !== undefined;
	}

	rowToggled(rowData: SiteCreationRow, _toggleExpandByItemCallback: (row: SiteCreationRow) => void) {
		const rowElement: any = this.elementRef.nativeElement.querySelector<HTMLElement>(
			`#grid-row-${rowData.requestCode}`,
		);

		// Accordion: set the expanded set explicitly. Calling the library toggle after a
		// clear races the grid's internal expandedKeys and can leave multiple rows open.
		const key = rowData.requestCode;
		const next = this.expandedKeys().has(key)
			? new Set<string | number>()
			: new Set<string | number>([key]);
		this.expandedKeys.set(next);
		this.gridRef.expandedKeys.set(next);

		this.recalculateHeight$.next({ rowElement });
	}

	onDrillInRowRefreshed(dto: SiteCreationRowDTO): void {
		this.replaceRow(dto);
		this.decisionCompleted.emit();
	}

	onOverviewLoaded(overview: SiteCreationOverviewDTO): void {
		const index = this.data.findIndex(row => row.requestCode === overview.row.requestCode);
		if (index < 0) {
			return;
		}
		const current = this.data[index];
		const next = [...this.data];
		next[index] = Object.assign(new SiteCreationRow(current), {
			stepProgress: toStepProgress(current, overview),
			children: current.children,
		});
		this.data = next;
		this.siteCreationService.setRows(this.data);
		this.cdr.markForCheck();
		this.recalculateHeight$.next(null);
	}

	private replaceRow(dto: SiteCreationRowDTO): void {
		const index = this.data.findIndex(row => row.requestId === dto.requestId);
		if (index < 0) {
			return;
		}
		const next = [...this.data];
		next[index] = this.toGridRow(dto);
		this.data = next;
		this.siteCreationService.setRows(this.data);
		this.cdr.markForCheck();
		this.recalculateHeight$.next(null);
	}

	private toGridRow(row: SiteCreationRowDTO): SiteCreationRow {
		if (!row.requestCode) {
			throw new Error('A saved site creation row must have a request id');
		}
		const overview = this.siteCreationService.getCachedOverview(row.requestCode);
		return Object.assign(new SiteCreationRow(row), {
			stepProgress: toStepProgress(row, overview),
			children: [
				{
					requestCode: `${row.requestCode}-DETAILS`,
					parentRequestCode: row.requestCode,
					availableActions: row.availableActions ?? [],
					overallStatus: row.overallStatus ?? null,
					globalName: row.globalName ?? null,
					processStages: row.processStages ?? [],
				},
			],
		});
	}
}
