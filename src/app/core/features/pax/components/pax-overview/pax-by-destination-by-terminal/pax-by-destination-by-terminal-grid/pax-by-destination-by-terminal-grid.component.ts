import { DecimalPipe, NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	computed,
	DestroyRef,
	inject,
	Input,
	OnInit,
	signal,
	ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTooltip } from '@angular/material/tooltip';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import {
	PAX_DESTINATION_BY_TERMINAL_FROZEN_COLUMNS,
	PAX_DESTINATION_BY_TERMINAL_MONTH_COLUMN,
} from 'app/core/features/pax/components/pax-overview/pax-by-destination-by-terminal/pax-by-destination-by-terminal-grid/pax-by-destination-by-terminal-table.constants';
import { PaxEstimatePipe } from 'app/core/features/pax/pipes/pax-estimate.pipe';
import { PaxPeriodValuePipe } from 'app/core/features/pax/pipes/pax-period-value.pipe';
import { HelperService } from 'app/core/services/helper.service';
import { PaxOverviewService } from 'app/core/features/pax/services/pax-overview.service';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { IPaxPeriodColumn } from 'app/shared/models/pax-table-period.model';
import { PaxRowDisplayPipe } from 'app/shared/pipes/pax-row-display.pipe';
import { PaxTooltipPipe } from 'app/shared/pipes/pax-tooltip.pipe';
import { _cloneDeep, _uniqBy } from 'app/shared/services/lodash-utils/utils';
import { PrimeTemplate, TreeNode } from 'primeng/api';
import { PaginatorModule } from 'primeng/paginator';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import { delay } from 'rxjs';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import {
	IPaxByDestinationByTerminalCompaniesRequest,
	IPaxByDestinationByTerminalDestinationCountriesRequest,
	IPaxByDestinationByTerminalOperationsRequest,
	IPaxByDestinationByTerminalTerminalsRequest,
} from '../pax-by-destination-by-terminal-request.model';
import {
	PaxCompanyData,
	PaxOperationData,
	PaxTerminalData,
	PaxTreeTableData,
	PaxTreeTableDataType,
} from '../pax-by-destination-by-terminal.models';
import { TreeTableSearchHighlightDirective, HighlightScrollState } from '../../tree-table-search-highlight/tree-table-search-highlight.directive';
import { PaxNodeType, PaxTreeTable } from './paxTreeTable';
import { IPaxByDestinationByTerminalGridColumn } from 'app/core/features/pax/models/pax-by-destination-by-terminal-column.model';
import { TreeTableScrollSyncDirective } from '../../tree-table-scroll-sync/tree-table-scroll-sync.directive';

@Component({
	selector: 'jhi-pax-by-destination-by-terminal-grid',
	templateUrl: './pax-by-destination-by-terminal-grid.component.html',
	styleUrls: ['../../../../pax-management.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	standalone: true,
	imports: [
		TreeTableModule,
		NgClass,
		PrimeTemplate,
		NgStyle,
		NgTemplateOutlet,
		PaginatorModule,
		MatTooltip,
		DecimalPipe,
		PaxRowDisplayPipe,
		PaxTooltipPipe,
		PaxEstimatePipe,
		PaxPeriodValuePipe,
		TreeTableSearchHighlightDirective,
		TreeTableScrollSyncDirective,
	],
})
export class PaxByDestinationByTerminalGridComponent implements OnInit {
	@ViewChild('paxByTerminalTable') paxByTerminalTable?: TreeTable;

	@Input() period: IPaxPeriod;
	@Input() configuration: IPaxOverviewSelection;
	@Input() granularity;

	readonly shouldRenderGrid = signal(false);
	readonly gridFrozenColumns = signal<IPaxByDestinationByTerminalGridColumn[]>([]);
	readonly gridScrollableColumns = signal<IPaxByDestinationByTerminalGridColumn[]>([]);
	readonly gridFrozenWidth = signal<number | undefined>(undefined);
	readonly allScrollableColumns = signal<IPaxByDestinationByTerminalGridColumn[]>([]);
	readonly treeTableVerticalScrollbarClass = signal('');
	readonly currentSearch = signal('');

	readonly searchHighlightScrollState: HighlightScrollState = {
		shouldScroll: false,
		shouldScrollToFirstRow: false,
	};

	readonly numberOfDisplayedScrollableColumns = signal(5);
	readonly totalScrollableColumns = computed(() => this.allScrollableColumns().length);
	readonly hasMultipleScrollablePages = computed(
		() => this.totalScrollableColumns() > this.numberOfDisplayedScrollableColumns(),
	);
	readonly frozenWidthCss = computed(() =>
		this.paxGridService.hasScrollableColumns(this.gridScrollableColumns())
			? `${this.gridFrozenWidth()}px`
			: '100%',
	);
	readonly paxTreeTable: PaxTreeTable;

	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly paxGridService = inject(PaxGridService);

	private readonly paxOverviewDataService = inject(PaxOverviewDataService);
	private readonly helperService = inject(HelperService);
	private readonly paxOverviewService = inject(PaxOverviewService);
	private readonly cdr = inject(ChangeDetectorRef);
	private readonly paxOverviewParamsService = inject(PaxOverviewParamsService);
	private readonly destroyRef = inject(DestroyRef);

	constructor() {
		this.paxTreeTable = new PaxTreeTable();
		this.paxTreeTable.setExpandHandler((event, expandAll) => this.onNodeExpand(event, expandAll));
	}

	ngOnInit() {
		this.listenToSearchChanges();
		this.resetColumns();
		this.populatePaxByTerminalTable();
	}

	resetColumns(): void {
		const frozenColumns = _cloneDeep(PAX_DESTINATION_BY_TERMINAL_FROZEN_COLUMNS);
		this.gridFrozenColumns.set(frozenColumns);
		this.gridFrozenWidth.set(this.paxGridService.getGridFrozenWidth(frozenColumns));
		this.gridScrollableColumns.set([]);
		this.allScrollableColumns.set([]);
		this.shouldRenderGrid.set(false);
		this.paxTreeTable.reset();
		this.treeTableVerticalScrollbarClass.set('');
		this.searchHighlightScrollState.shouldScroll = false;
		this.searchHighlightScrollState.shouldScrollToFirstRow = false;
	}

	populatePaxByTerminalTable(): void {
		const params: IPaxByDestinationByTerminalCompaniesRequest = {
			subregionIds: this.configuration.subregions.map(it => it.id),
			countryIds: _uniqBy(this.configuration.countries, 'id').map(t => t.id),
			companyIds: this.configuration.companies.map(it => it.id),
			period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
			isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
		};

		this.paxOverviewService
			.getDestinationByTerminalCompanies(params)
			.pipe(takeUntilDestroyed(this.destroyRef), delay(0))
			.subscribe(result => this.handleCompaniesResponse(result));
	}

	refreshGrid(): void {
		this.resetColumns();
		this.populatePaxByTerminalTable();
	}

	listenToSearchChanges(): void {
		this.paxOverviewDataService
			.getCurrentSearch()
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe((searchValue = '') => this.onCurrentSearchChange(searchValue));
	}

	private setTableToBeScrollable(): void {
		if (!this.paxGridService.hasScrollableColumns(this.gridScrollableColumns())) {
			this.gridScrollableColumns.set(_cloneDeep(this.gridFrozenColumns()));
			this.gridFrozenColumns.set([]);
			this.gridFrozenWidth.set(undefined);
		}
	}

	setPeriodColumns(periods: IPaxPeriodColumn[]): void {
		for (const period of periods) {
			const column: IPaxByDestinationByTerminalGridColumn = _cloneDeep(
				PAX_DESTINATION_BY_TERMINAL_MONTH_COLUMN,
			);

			column.header = this.paxGridService.getColumnHeader(period, this.granularity);
			column.uploadedThroughPortal = period.uploadedThroughPortal;
			column.isEstimated = period.isEstimated;

			this.addColumn(column);
			this.gridScrollableColumns.set(
				this.paxGridService.getScrollableColumns(
					this.allScrollableColumns(),
					this.numberOfDisplayedScrollableColumns(),
				),
			);
		}
	}

	private addColumn(column: IPaxByDestinationByTerminalGridColumn) {
		this.allScrollableColumns.update(columns => [...columns, column]);
	}

	changeColumnsPage(event: any): void {
		this.gridScrollableColumns.set(
			this.allScrollableColumns().slice(event.first, event.first + event.rows),
		);
		this.helperService.detectChanges(this.cdr);
	}

	onNodeExpand(event, expandAll?: boolean): void {
		const node: TreeNode = event.node;
		const nodeData = node.data as PaxTreeTableData<PaxTreeTableDataType>;

		switch (nodeData.nodeType) {
			case PaxNodeType.COMPANY:
				this.getOperations(event, expandAll);
				break;
			case PaxNodeType.OPERATION:
				this.getTerminals(event, expandAll);
				break;
			case PaxNodeType.TERMINAL:
				this.getDestinationCountries(event, expandAll);
				break;
		}
	}

	getOperations(event: any, expandAll?: boolean): void {
		const node: TreeNode = event.node;
		const companyData = node.data as PaxCompanyData;
		const companyId = companyData.metadata.id;

		const selectedCompany = this.configuration.companies.find(company => company.id === companyId);

		const params: IPaxByDestinationByTerminalOperationsRequest = {
			subregionId: selectedCompany?.subregionId,
			countryId: selectedCompany?.countryId,
			companyId,
			period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
			isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
		};

		this.paxOverviewService
			.getDestinationByTerminalOperations(params)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(resp => this.handlePaxTreeDataResponse(node, expandAll, resp));
	}

	getTerminals(event: any, expandAll?: boolean): void {
		const node: TreeNode = event.node;
		const operationData = node.data as PaxOperationData;
		const companyData = node.parent.data as PaxCompanyData;

		const companyId = companyData.metadata.id;
		const selectedCompany = this.configuration.companies.find(company => company.id === companyId);

		const params: IPaxByDestinationByTerminalTerminalsRequest = {
			subregionId: selectedCompany?.subregionId,
			countryId: selectedCompany?.countryId,
			companyId,
			operationId: operationData.metadata.id,
			period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
			isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
		};

		this.paxOverviewService
			.getDestinationByTerminalTerminals(params)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(resp => this.handlePaxTreeDataResponse(node, expandAll, resp));
	}

	getDestinationCountries(event: any, expandAll?: boolean) {
		const node: TreeNode = event.node;
		const terminalData = node.data as PaxTerminalData;
		const operationData = node.parent.data as PaxOperationData;
		const companyData = node.parent.parent.data as PaxCompanyData;

		const companyId = companyData.metadata.id;
		const selectedCompany = this.configuration.companies.find(company => company.id === companyId);

		const params: IPaxByDestinationByTerminalDestinationCountriesRequest = {
			subregionId: selectedCompany?.subregionId,
			countryId: selectedCompany?.countryId,
			companyId,
			operationId: operationData.metadata.id,
			terminalId: terminalData.metadata.terminalId,
			terminalPassengerType: terminalData.metadata.terminalPassengerType,
			locationId: terminalData.metadata.locationId,
			period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
			isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
		};

		this.paxOverviewService
			.getDestinationByTerminalDestinationCountries(params)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(resp => this.handlePaxTreeDataResponse(node, expandAll, resp));
	}

	private handleCompaniesResponse(result: PaxCompanyData[] | null | undefined): void {
		if (!result?.length) {
			this.applyNoCompaniesState();
			return;
		}

		const periods = result[0]?.periods || [];

		if (periods.length) {
			this.setPeriodColumns(periods);
		}

		this.setTableToBeScrollable();
		this.shouldRenderGrid.set(true);
		this.paxTreeTable.setTableRows(this.paxTreeTable.mapToTreeNodes(result));
		this.updateVerticalScrollbarClass();
	}

	private applyNoCompaniesState(): void {
		this.shouldRenderGrid.set(true);
		this.paxTreeTable.setTableRows([]);
		this.updateVerticalScrollbarClass();
	}

	private updateVerticalScrollbarClass(): void {
		this.treeTableVerticalScrollbarClass.set(
			this.helperService.treeTableHasVerticalScrollbar(this.paxByTerminalTable),
		);
	}

	private handlePaxTreeDataResponse(node: TreeNode, expandAll: boolean | undefined, resp): void {
		node.children = node.data?.nodeType === PaxNodeType.TERMINAL
 			? this.paxTreeTable.mapDestinationCountriesToTreeNodes(resp)
 			: this.paxTreeTable.mapToTreeNodes(resp);
		this.paxTreeTable.refreshRows();
		this.helperService.detectChanges(this.cdr);
 		this.updateVerticalScrollbarClass();
		this.paxTreeTable.expandAllChildren(node, expandAll);
	}

	private onCurrentSearchChange(searchValue: string): void {
		this.currentSearch.set(searchValue);
		this.searchHighlightScrollState.shouldScroll = true;
		if (!searchValue) {
			this.searchHighlightScrollState.shouldScrollToFirstRow = true;
		}
	}
}
