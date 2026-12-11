import { GridControlType, GridFieldType, IGridColumn } from '@avolta-ag/ng-library/components/grid';
import { ProcessDefinitionRow } from '../../models/site-creation-admin.model';

export const PROCESS_DEFINITION_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
export const PROCESS_DEFINITION_MAX_VISIBLE_ROWS = 10;

export const PROCESS_DEFINITION_COLUMNS: IGridColumn<ProcessDefinitionRow>[] = [
	{
		field: 'name',
		name: 'Name',
		width: '500px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputString,
		tooltip: true,
	},
	{
		field: 'version',
		name: 'Version',
		width: '200px',
		fieldType: GridFieldType.Number,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputNumber,
	},
	{
		field: 'actions',
		name: 'Actions',
		width: '200px',
		fieldType: GridFieldType.String,
		sortable: false,
		filterable: false,
	},
];
