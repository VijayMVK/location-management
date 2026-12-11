import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	input,
	output,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import {
	GridBodyCell,
	GridBodyRow,
	GridEmptyColumn,
	GridModule,
	IGridColumn,
	IGridFilterOptionsMap,
	IGridLazyLoadEvent,
} from '@avolta-ag/ng-library/components/grid';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import {
	COMPANY_COLUMNS,
	COMPANY_PAGE_SIZE_OPTIONS,
	CompanyRow,
	toCompaniesQuery,
	toCompanyRow,
	toGridFilterOptions,
} from '.';
import { SCCompany } from '../../../models';
import { CompaniesQuery, CompaniesResponseDTO } from './models';

@Component({
	selector: 'app-company-selection-grid',
	standalone: true,
	imports: [Icon, GridModule, GridBodyRow, GridBodyCell, GridEmptyColumn],
	templateUrl: './company-selection-grid.component.html',
	styleUrl: './company-selection-grid.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class CompanySelectionGridComponent {
	@HostBinding('class') readonly hostClass = 'company-selection-grid';

	/** `null` until the parent's first query returns. */
	readonly companiesPage = input<CompaniesResponseDTO | null>(null);
	/** Highlights the row the user has picked but not yet confirmed. */
	readonly selectedCompanyId = input<string | null>(null);
	readonly scrollHeight = input('420px');
	readonly loading = input<boolean>(true);

	readonly companySelected = output<SCCompany>();
	/** Emitted on page and sort changes and when a filter is blurred; the parent queries the backend and feeds `companiesPage`. */
	readonly queryChange = output<CompaniesQuery>();

	readonly columns: IGridColumn<CompanyRow>[] = COMPANY_COLUMNS;
	readonly pageSizeOptions = COMPANY_PAGE_SIZE_OPTIONS;

	private readonly companies = computed(() => this.companiesPage()?.content ?? []);
	readonly rows = computed<CompanyRow[]>(() => this.companies().map(toCompanyRow));
	private readonly cachedSelectedFilterOptions = signal<IGridFilterOptionsMap>({});

	/** Backend options plus selected values whose labels disappeared from the current facets. */
	readonly filterOptions = computed<IGridFilterOptionsMap>(() => {
		const page = this.companiesPage();
		const options = page ? toGridFilterOptions(page.filters) : {};
		const cached = this.cachedSelectedFilterOptions();
		for (const field of ['countryName', 'subregionName'] as const) {
			const currentOptions = options[field] ?? [];
			const currentKeys = new Set(currentOptions.map(option => Number(option.key)));
			options[field] = [
				...currentOptions,
				...(cached[field] ?? []).filter(option => !currentKeys.has(Number(option.key))),
			];
		}
		return options;
	});
	readonly totalRecords = signal(0);
	readonly pageIndex = signal(0);

	constructor() {
		// The backend may return a different page than requested, e.g. page 0 after a filter change.
		effect(
			() => {
				const page = this.companiesPage();
				if (page) {
					this.pageIndex.set(page.number);
				}
				this.totalRecords.set(page?.totalElements ?? 0);
			},
			{ allowSignalWrites: true },
		);
	}

	onLazyLoad(event: IGridLazyLoadEvent<CompanyRow>): void {
		const query = toCompaniesQuery(event);
		const options = this.filterOptions();
		const cached: IGridFilterOptionsMap = {};
		for (const [field, ids] of [
			['countryName', query.filters.countryIds],
			['subregionName', query.filters.subregionIds],
		] as const) {
			const selectedIds = new Set(ids ?? []);
			cached[field] = (options[field] ?? []).filter(option => selectedIds.has(Number(option.key)));
		}
		this.cachedSelectedFilterOptions.set(cached);
		this.queryChange.emit(query);
	}

	selectRow(row: CompanyRow): void {
		const company = this.companies().find(candidate => candidate.id === row.id);
		if (company) {
			this.companySelected.emit(company);
		}
	}
}
