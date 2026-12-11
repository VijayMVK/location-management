import { environment } from 'src/environments/environment';
import { FieldDataType, FieldDependencyRuleType } from '../models/site-creation-admin.model';

export const SITE_CREATION_ADMIN_API_URL = `${environment.serverApiUrl}api/sm/site-creation/admin/`;

export const FIELD_DATA_TYPES: FieldDataType[] = ['STRING', 'NUMBER', 'BOOLEAN', 'DATE', 'DECIMAL', 'MULTI'];
export const TEXT_FORMAT_DATA_TYPES: FieldDataType[] = ['STRING', 'MULTI'];
export const NUMERIC_FORMAT_DATA_TYPES: FieldDataType[] = ['NUMBER', 'DECIMAL'];

export interface RuleTypeOption {
	label: string;
	description: string;
}

export const RULE_TYPES: FieldDependencyRuleType[] = [
	'VISIBLE_IF',
	'REQUIRED_IF',
	'DEFAULT_FROM',
	'VALUE_CONSTRAINT',
	'WARNING_IF',
];

export const RULE_TYPE_OPTIONS: Record<FieldDependencyRuleType, RuleTypeOption> = {
	VISIBLE_IF: {
		label: 'Visible If',
		description:
			'The field is shown only when the expression is true. A hidden field is not validated and its value is dropped.',
	},
	REQUIRED_IF: {
		label: 'Required If',
		description: "Replaces the field's base Required setting with the result of the expression.",
	},
	DEFAULT_FROM: {
		label: 'Default From',
		description: "Pre-fills the field with the expression's value when it has no value, e.g. #values['global_name'].",
	},
	VALUE_CONSTRAINT: {
		label: 'Value Constraint',
		description: 'Submit is rejected with the message when the expression is false.',
	},
	WARNING_IF: {
		label: 'Warning If',
		description: 'The message is shown under the field while the expression is true. It never blocks.',
	},
};

/** A field may have at most one rule of each of these types. */
export const SINGLE_RULE_TYPES: FieldDependencyRuleType[] = ['VISIBLE_IF', 'REQUIRED_IF', 'DEFAULT_FROM'];
export const MESSAGE_RULE_TYPES: FieldDependencyRuleType[] = ['VALUE_CONSTRAINT', 'WARNING_IF'];
export const MESSAGE_REQUIRED_RULE_TYPES: FieldDependencyRuleType[] = ['WARNING_IF'];

export const SUB_PROCESS_HANDLER_KEY = 'SUB_PROCESS';

/** Keys added to `#values` by the backend; also valid lookup filter keys. Field keys may not start with `_`. */
export const RESERVED_RULE_KEYS = [
	'_region',
	'_region_label',
	'_company_group',
	'_company_code',
	'_transit_location_type',
];
export const RESERVED_FIELD_KEY_PREFIX = '_';

/** Keys that application code depends on; renaming or deleting them needs a code change. */
export const PROTECTED_STEP_KEYS = [
	'WIZARD_STEP_1',
	'WIZARD_STEP_2',
	'WIZARD_STEP_3',
	'WIZARD_STEP_4',
	'WIZARD_STEP_5',
	'WIZARD_STEP_6',
	'WIZARD_STEP_7',
	'PROFIT_COST_CENTRE',
	'SAP',
	'GAMMA',
];
export const PROTECTED_FIELD_KEYS = ['company_id', 'transit_location_id', 'global_name', 'location_type'];
export const PROTECTED_PROCESS_NAMES = ['site-creation-v1', 'site-creation-wizard-v1'];

export const TARGET_IDENTIFIER_PATTERN = /^[A-Za-z_]\w*$/;

export const PROCESS_NAME_MAX_LENGTH = 100;
export const STEP_KEY_MAX_LENGTH = 60;
export const FIELD_KEY_MAX_LENGTH = 50;
export const FIELD_LABEL_MAX_LENGTH = 200;
export const FIELD_PATTERN_MAX_LENGTH = 200;
export const TARGET_IDENTIFIER_MAX_LENGTH = 60;
export const FORMAT_SCALE_MAX = 255;
export const MAX_LOOKUP_FILTER_KEYS = 20;
export const EXPRESSION_MAX_LENGTH = 500;
export const RULE_MESSAGE_MAX_LENGTH = 255;

export const LOCKED_HINT = 'Locked: requests have already started this process.';
export const NOT_YET_APPLIED_LABEL = 'Not yet applied';

export const EXPRESSION_HINT =
	"Use #values['field_key'] to read a value. Every value is text, so compare with quotes: " +
	"#values['hybrid_flag'] == 'true'. Combine with and, or, !=, == null. Method calls are not allowed. " +
	`Reserved keys: ${RESERVED_RULE_KEYS.join(', ')}.`;

export const GENERIC_SAVE_ERROR = 'The change could not be saved. Please try again.';
export const NOT_FOUND_ERROR = 'This item no longer exists.';

export const STEP_DIALOG_WIDTH = '640px';
export const FIELD_DIALOG_WIDTH = '840px';
export const RULE_DIALOG_WIDTH = '840px';
export const CREATE_DIALOG_WIDTH = '480px';
export const CONFIRM_DIALOG_WIDTH = '440px';
export const DRAWER_PANEL_CLASS = 'site-creation-admin-drawer';

/** Matches the library's default body row height so a grid can be sized to its rows. */
export const GRID_ROW_HEIGHT_PX = 41;
export const GRID_EMPTY_HEIGHT_PX = 120;
