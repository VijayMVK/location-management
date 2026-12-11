import { GridFieldType, IGridColumn } from '@avolta-ag/ng-library/components/grid';
import { FieldRow, RuleRow } from '../../../models/site-creation-admin.model';

export const STEP_GRID_MAX_VISIBLE_ROWS = 8;

export type StepCardTab = 'fields' | 'rules';
export const STEP_CARD_TAB_FIELDS: StepCardTab = 'fields';
export const STEP_CARD_TAB_RULES: StepCardTab = 'rules';

export interface StepCardEmptyState {
	icon: string;
	title: string;
	description: string;
}

export const EMPTY_FIELDS_STATE: StepCardEmptyState = {
	icon: 'list_alt',
	title: 'No fields on this step',
	description: 'Use "Add Field" to define the inputs this step collects.',
};

export const EMPTY_RULES_STATE: StepCardEmptyState = {
	icon: 'rule',
	title: 'No rules on this step',
	description: 'Use "Add Rule" to make a field required, visible or validated based on other fields.',
};

export const EMPTY_RULES_NO_FIELDS_STATE: StepCardEmptyState = {
	icon: 'rule',
	title: 'No rules on this step',
	description: 'Add a field first: a rule always targets a field of this step.',
};

export const FIELD_COLUMNS: IGridColumn<FieldRow>[] = [
	{ field: 'displayOrder', name: 'Order', width: '200px', fieldType: GridFieldType.Number, sortable: true },
	{ field: 'fieldKey', name: 'Key', width: '200px', fieldType: GridFieldType.String, sortable: true, tooltip: true },
	{ field: 'label', name: 'Label', width: '240px', fieldType: GridFieldType.String, sortable: true, tooltip: true },
	{ field: 'dataType', name: 'Type', width: '120px', fieldType: GridFieldType.String, sortable: true },
	{ field: 'required', name: 'Required', width: '110px', fieldType: GridFieldType.String, sortable: true },
	{ field: 'mapping', name: 'Location mapping', width: '240px', fieldType: GridFieldType.String, tooltip: true },
	{ field: 'actions', name: 'Actions', width: '120px', fieldType: GridFieldType.String },
];

export const RULE_COLUMNS: IGridColumn<RuleRow>[] = [
	{ field: 'targetFieldKey', name: 'Target field', width: '200px', fieldType: GridFieldType.String, sortable: true, tooltip: true },
	{ field: 'ruleType', name: 'Rule', width: '160px', fieldType: GridFieldType.String, sortable: true },
	{ field: 'expression', name: 'Expression', width: '360px', fieldType: GridFieldType.String, tooltip: true },
	{ field: 'message', name: 'Message', width: '240px', fieldType: GridFieldType.String, tooltip: true },
	{ field: 'actions', name: 'Actions', width: '120px', fieldType: GridFieldType.String },
];
