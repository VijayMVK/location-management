import { GridControlType, GridFieldType, IGridColumn } from '@avolta-ag/ng-library/components/grid';
import { CompanyRow } from '.';

export const COMPANY_PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

export const COMPANY_COLUMNS: IGridColumn<CompanyRow>[] = [
	{
		field: 'company',
		name: 'Company',
		width: '480px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputString,
		filterConfig: {
			applyOn: 'commit',
		},
		advancedSearch: true,
		tooltip: true,
	},
	{
		field: 'subregionName',
		name: 'Subregion',
		width: '220px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		filterConfig: {
			applyOn: 'commit',
		},
		advancedSearch: true,
	},
	{
		field: 'countryName',
		name: 'Country',
		width: '220px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		filterConfig: {
			applyOn: 'commit',
		},
		advancedSearch: true,
	},
];
