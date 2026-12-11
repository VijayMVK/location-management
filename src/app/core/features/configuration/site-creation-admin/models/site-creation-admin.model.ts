export type FieldDataType = 'STRING' | 'NUMBER' | 'BOOLEAN' | 'DATE' | 'DECIMAL' | 'MULTI';

export type FieldDependencyRuleType =
	| 'VISIBLE_IF'
	| 'REQUIRED_IF'
	| 'DEFAULT_FROM'
	| 'VALUE_CONSTRAINT'
	| 'WARNING_IF';

export interface ProcessDefinitionSummary {
	id: number;
	name: string;
	version: number;
}

export interface ProcessDefinitionDetail {
	id: number;
	name: string;
	version: number;
	/** Process instances (in any status) that run this definition; above zero the structure is locked. */
	instanceCount: number;
	steps: StepDefinitionDetail[];
}

export interface StepDefinitionDetail {
	id: number;
	sequenceNo: number;
	stepKey: string;
	handlerKey: string;
	required: boolean;
	config: string | null;
	fields: FieldDefinitionAdmin[];
	dependencies: FieldDependencyAdmin[];
}

export interface FieldDefinitionAdmin {
	id: number;
	fieldKey: string;
	label: string;
	dataType: FieldDataType;
	required: boolean;
	displayOrder: number;
	maxLength?: number | null;
	pattern?: string | null;
	minValue?: number | null;
	maxValue?: number | null;
	maxScale?: number | null;
	maxPrecision?: number | null;
	lookupSource?: string | null;
	lookupFilterFieldKeys?: string[];
	targetTable?: string | null;
	targetColumn?: string | null;
	/** Read-only: returned by the API but cannot be set. */
	derivedFrom?: string | null;
}

export interface FieldDependencyAdmin {
	id: number;
	targetFieldKey: string;
	ruleType: FieldDependencyRuleType;
	expression: string;
	message?: string | null;
}

export interface HandlerInfo {
	key: string;
	async: boolean;
	/** Null when the handler takes no config. */
	configHint: string | null;
}

export interface LookupSource {
	key: string;
	/** Filters the provider always applies, besides those a field configures. */
	filterKeys: string[];
}

export interface CreateProcessDefinitionRequest {
	name: string;
	version: number;
}

export interface UpsertStepRequest {
	sequenceNo: number;
	stepKey: string;
	handlerKey: string;
	required: boolean;
	config: string | null;
}

export interface ReorderStepsRequest {
	stepIds: number[];
}

export type UpsertFieldRequest = Omit<FieldDefinitionAdmin, 'id' | 'derivedFrom'>;

export interface UpsertDependencyRequest {
	targetFieldKey: string;
	ruleType: FieldDependencyRuleType;
	expression: string;
	message?: string | null;
}

export interface SiteCreationAdminApiError {
	timestamp: string;
	status: number;
	message: string;
	/** Empty when the error is not about one property. */
	fieldKey: string;
}

export interface SubProcessConfig {
	processDefinitionName: string;
	copyUpFieldKeys?: string[];
}

export interface ConfirmDialogData {
	message: string;
	confirmLabel: string;
}

export interface ProcessDefinitionRow {
	id: number;
	name: string;
	version: number;
	actions: string;
}

export interface FieldRow {
	id: number;
	displayOrder: number;
	fieldKey: string;
	label: string;
	dataType: FieldDataType;
	required: string;
	mapping: string;
	actions: string;
}

export interface RuleRow {
	id: number;
	targetFieldKey: string;
	ruleType: string;
	expression: string;
	message: string;
	actions: string;
}

export interface StepFormDialogData {
	definitionId: number;
	step: StepDefinitionDetail | null;
	stepCount: number;
	isLocked: boolean;
	isProtected: boolean;
	handlers: HandlerInfo[];
	otherDefinitions: ProcessDefinitionSummary[];
}

export interface FieldFormDialogData {
	step: StepDefinitionDetail;
	field: FieldDefinitionAdmin | null;
	processFieldKeys: string[];
	lookupSources: LookupSource[];
	processRules: FieldDependencyAdmin[];
	isLocked: boolean;
	isProtected: boolean;
}

export interface DependencyFormDialogData {
	step: StepDefinitionDetail;
	dependency: FieldDependencyAdmin | null;
}
