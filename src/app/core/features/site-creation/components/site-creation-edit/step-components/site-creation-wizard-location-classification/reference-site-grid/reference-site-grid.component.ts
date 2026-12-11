import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	input,
	output,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import {
	GridControlType,
	GridBodyCell,
	GridBodyRow,
	GridEmptyColumn,
	GridFieldType,
	GridModule,
	IGridColumn,
	IGridFilterOption,
	IGridFilterOptionsMap,
} from '@avolta-ag/ng-library/components/grid';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { ReferenceSiteDTO } from './reference-site.dto';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { sortByText } from 'app/core/features/site-creation/components/site-creation-edit';

type ReferenceSiteGridRow = ReferenceSiteDTO & { _codeName: string };

@Component({
	selector: 'app-reference-site-grid',
	standalone: true,
	imports: [Icon, GridModule, GridBodyRow, GridBodyCell, GridEmptyColumn, Tooltip],
	templateUrl: './reference-site-grid.component.html',
	styleUrl: './reference-site-grid.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ReferenceSiteGridComponent {
	@HostBinding('class') readonly hostClass = 'reference-site-grid';

	readonly referenceSites = input.required<ReferenceSiteDTO[]>();
	readonly selectedReferenceSite = input<ReferenceSiteDTO | null>(null);
	readonly referenceSiteSelected = output<ReferenceSiteDTO>();
	readonly pageSizeOptions = [5, 10, 20] as const;
	readonly pageSize = signal(5);
	private readonly selectedRowKey = signal<string | null>(null);
	readonly rows = computed<ReferenceSiteGridRow[]>(() =>
		this.referenceSites()
			.map(referenceSite => ({
				...referenceSite,
				_codeName: `${referenceSite.globalShopCode}-${referenceSite.globalShopName}`,
			}))
			.map(it => ({
				...it,
				_codeName: it._codeName.replace(/-/g, ' - ').trim(),
			})),
	);
	readonly selectedReferenceSiteKey = computed(
		() => this.selectedReferenceSite()?.globalShopCode ?? this.selectedRowKey(),
	);
	readonly columns: IGridColumn<ReferenceSiteGridRow>[] = [
		{
			field: '_codeName',
			name: 'Global Scope Code - Name',
			width: '360px',
			fieldType: GridFieldType.String,
			filterable: true,
			filterControlType: GridControlType.InputString,
			filterConfig: {
				conditions: ['contains'],
				defaultCondition: 'contains',
			},
			hideable: false,
		},
		{
			field: 'localShopCode',
			name: 'Local Shop Code',
			width: '160px',
			fieldType: GridFieldType.String,
			filterable: true,
			filterControlType: GridControlType.MultiSelect,
			hideable: false,
		},
		{
			field: 'centralFinanceCode',
			name: 'Central Finance Code',
			width: '190px',
			fieldType: GridFieldType.String,
			filterable: true,
			filterControlType: GridControlType.MultiSelect,
			hideable: false,
		},
		{
			field: 'sapCode',
			name: 'SAP Code',
			width: '120px',
			fieldType: GridFieldType.String,
			filterable: true,
			filterControlType: GridControlType.MultiSelect,
			hideable: false,
		},
	];
	readonly filterOptions = computed<IGridFilterOptionsMap>(() => {
		const referenceSites = this.rows();
		return {
			_codeName: toFilterOptions(referenceSites.map(site => site._codeName)),
			localShopCode: toFilterOptions(referenceSites.map(site => site.localShopCode)),
			centralFinanceCode: toFilterOptions(referenceSites.map(site => site.centralFinanceCode)),
			sapCode: toFilterOptions(referenceSites.map(site => site.sapCode)),
		};
	});

	selectRow(referenceSite: ReferenceSiteGridRow): void {
		this.selectedRowKey.set(referenceSite.globalShopCode);
		const selectedSite = this.referenceSites().find(
			site => site.globalShopCode === referenceSite.globalShopCode,
		);
		if (selectedSite) {
			this.referenceSiteSelected.emit(selectedSite);
		}
	}
}

function toFilterOptions(values: (string | null | undefined)[]): IGridFilterOption[] {
	return sortByText(
		[...new Set(values)].filter((value): value is string => typeof value === 'string'),
		value => value,
	).map(value => ({ key: value, label: value }));
}
