import { GridControlType, GridFieldType, IGridColumn } from '@avolta-ag/ng-library/components/grid';
import {
	DashboardProgressStatus,
	OverallStatusSeverity,
} from '../dashboard-progress-tag';
import { ProgressStatus } from '../../progress-tag';
import { SiteCreationRow } from './models';

/** Width per stage slot (label + pill). Keep in sync with progress-cell step flex-basis. */
export const PROGRESS_STEP_WIDTH = 168;
const stepCount = 5;
/** 5 stage slots + 4 connectors (12px) + cell padding. */
const stepProgressHeaderWidth = `${stepCount * PROGRESS_STEP_WIDTH + 4 * 12 + 16}px`;

/**
 * Supervisor Approve / Reject / Return (TSD E2 / E3).
 * Shown as the first column for Supervisor / Admin.
 */
export const SITE_CREATION_ACTIONS_COLUMN: IGridColumn<SiteCreationRow> = {
	field: 'availableActions',
	name: 'Actions',
	width: '320px',
	fieldType: GridFieldType.String,
	sortable: false,
	filterable: false,
};

/** Shared columns for every role (TSD §5.1 / mockup). */
export const SITE_CREATION_REQUEST_COLUMNS: IGridColumn<SiteCreationRow>[] = [
	{
		field: 'requestCode',
		name: 'Request ID',
		width: '180px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputString,
		tooltip: true,
	},
	{
		field: 'globalName',
		name: 'Location Name',
		width: '220px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputString,
	},
	{
		field: 'locationType',
		name: 'Location Type',
		width: '180px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		tooltip: true,
	},
	{
		field: 'companyName',
		name: 'Company',
		width: '180px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		tooltip: true,
	},
	{
		field: 'region',
		name: 'Region',
		width: '140px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		tooltip: true,
	},
	{
		field: 'overallStatus',
		name: 'Overall Status',
		width: '190px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.MultiSelect,
		tooltip: true,
	},
	{
		field: 'stepProgress',
		name: 'Step Progress',
		width: stepProgressHeaderWidth,
		fieldType: 'progress',
		sortable: false,
	} as unknown as IGridColumn<SiteCreationRow>,
	{
		field: 'actionRequired',
		name: 'Action Required',
		width: '200px',
		fieldType: GridFieldType.Boolean,
		sortable: false,
		trueLabel: '🔔',
		falseLabel: '',
	},
	{
		field: 'createdAt',
		name: 'Created Date',
		width: '170px',
		fieldType: GridFieldType.Date,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.DatePicker,
	},
	{
		field: 'lastUpdatedAt',
		name: 'Last Updated',
		width: '170px',
		fieldType: GridFieldType.Date,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.DatePicker,
	},
];

/** Extra columns for Supervisor / Admin (TSD §6.2). */
export const SITE_CREATION_SUPERVISOR_COLUMNS: IGridColumn<SiteCreationRow>[] = [
	{
		field: 'requesterName',
		name: 'Requester',
		width: '200px',
		fieldType: GridFieldType.String,
		sortable: true,
		filterable: true,
		filterControlType: GridControlType.InputString,
		tooltip: true,
	},
	{
		field: 'daysOpen',
		name: 'Days Open',
		width: '140px',
		fieldType: GridFieldType.Number,
		sortable: true,
		filterable: false,
	},
];

/**
 * Supervisor extras before Created Date.
 * Actions is first only when the current page has at least one decision action
 * (so Draft-only pages do not reserve empty Actions space).
 */
export function siteCreationGridColumns(
	includeSupervisorColumns: boolean,
	includeActionsColumn = false,
): IGridColumn<SiteCreationRow>[] {
	if (!includeSupervisorColumns) {
		return SITE_CREATION_REQUEST_COLUMNS;
	}
	const createdIndex = SITE_CREATION_REQUEST_COLUMNS.findIndex(c => c.field === 'createdAt');
	const withSupervisor = [
		...SITE_CREATION_REQUEST_COLUMNS.slice(0, createdIndex),
		...SITE_CREATION_SUPERVISOR_COLUMNS,
		...SITE_CREATION_REQUEST_COLUMNS.slice(createdIndex),
	];
	return includeActionsColumn ? [SITE_CREATION_ACTIONS_COLUMN, ...withSupervisor] : withSupervisor;
}

/** Typed wizard step paths for Return (TSD E3 `targetStep`). */
export const RETURNABLE_WIZARD_STEPS: ReadonlyArray<{ path: string; label: string }> = [
	{ path: 'company-selection', label: '1. Company Selection' },
	{ path: 'location-classification', label: '2. Location Classification' },
	{ path: 'location-identity', label: '3. Location Identity' },
	{ path: 'physical-location', label: '4. Physical Location' },
	{ path: 'operational-schedule-details', label: '5. Operational and Schedule Details' },
	{ path: 'enrichment', label: '6. Enrichment' },
];

/** E2 `decision` values. */
export type ApprovalDecision = 'APPROVED' | 'REJECTED';

export const HEADER_STEPS = [
	{ label: 'LM Process', severity: DashboardProgressStatus.BLANK, width: PROGRESS_STEP_WIDTH },
	{ label: 'Profit / Cost Centre', severity: DashboardProgressStatus.BLANK, width: PROGRESS_STEP_WIDTH },
	{ label: 'SAP Site', severity: DashboardProgressStatus.BLANK, width: PROGRESS_STEP_WIDTH },
	{ label: 'Gamma Site', severity: DashboardProgressStatus.BLANK, width: PROGRESS_STEP_WIDTH },
	{ label: 'Done', severity: DashboardProgressStatus.BLANK, width: PROGRESS_STEP_WIDTH },
];

/** Overall request status — wire codes from BE. */
export enum OverallStatus {
	DRAFT = 'DRAFT',
	PENDING_APPROVAL = 'PENDING_APPROVAL',
	RETURNED_FOR_MODIFICATION = 'RETURNED_FOR_MODIFICATION',
	APPROVED_IN_PROGRESS = 'APPROVED_IN_PROGRESS',
	WAITING_FOR_INPUT = 'WAITING_FOR_INPUT',
	BLOCKED = 'BLOCKED',
	SITE_CREATED = 'SITE_CREATED',
	RECORD_COMPLETE = 'RECORD_COMPLETE',
	REJECTED = 'REJECTED',
	CANCELLED = 'CANCELLED',
}

export const OVERALL_STATUS_LABEL: Record<OverallStatus, string> = {
	[OverallStatus.DRAFT]: 'Draft',
	[OverallStatus.PENDING_APPROVAL]: 'Pending Approval',
	[OverallStatus.RETURNED_FOR_MODIFICATION]: 'Returned for Modification',
	[OverallStatus.APPROVED_IN_PROGRESS]: 'Approved / In Progress',
	[OverallStatus.WAITING_FOR_INPUT]: 'Waiting for Input',
	[OverallStatus.BLOCKED]: 'Blocked',
	[OverallStatus.SITE_CREATED]: 'Site Created',
	[OverallStatus.RECORD_COMPLETE]: 'Record Complete',
	[OverallStatus.REJECTED]: 'Rejected',
	[OverallStatus.CANCELLED]: 'Cancelled',
};

export const OVERALL_STATUS_SEVERITY: Record<OverallStatus, OverallStatusSeverity> = {
	[OverallStatus.DRAFT]: OverallStatusSeverity.GREY,
	[OverallStatus.PENDING_APPROVAL]: OverallStatusSeverity.LIME,
	[OverallStatus.RETURNED_FOR_MODIFICATION]: OverallStatusSeverity.AMBER,
	[OverallStatus.APPROVED_IN_PROGRESS]: OverallStatusSeverity.GREEN,
	[OverallStatus.WAITING_FOR_INPUT]: OverallStatusSeverity.YELLOW,
	[OverallStatus.BLOCKED]: OverallStatusSeverity.RED,
	[OverallStatus.SITE_CREATED]: OverallStatusSeverity.GREEN,
	[OverallStatus.RECORD_COMPLETE]: OverallStatusSeverity.DARK_GREEN,
	[OverallStatus.REJECTED]: OverallStatusSeverity.RED,
	[OverallStatus.CANCELLED]: OverallStatusSeverity.DARK_GREY,
};

/** BE `RequestStatusFilter` for the tab / tile view. */
export enum RequestStatusFilter {
	DRAFT = 'DRAFT',
	PENDING_APPROVAL = 'PENDING_APPROVAL',
	IN_PROGRESS = 'IN_PROGRESS',
	BLOCKED = 'BLOCKED',
	COMPLETED = 'COMPLETED',
	REJECTED = 'REJECTED',
}

/** Stage badge statuses from BE (TSD §4.1 + LM pending-approval + MANUAL_CODE_ENTRY). */
export enum StageProgressStatus {
	NOT_STARTED = 'NOT_STARTED',
	IN_PROGRESS = 'IN_PROGRESS',
	PENDING_APPROVAL = 'PENDING_APPROVAL',
	/** External-code stage open (package / CFIN pending). */
	PENDING = 'PENDING',
	WAITING_FOR_INPUT = 'WAITING_FOR_INPUT',
	/** BE step status from GET …/stages/PROFIT_COST_CENTRE. */
	WAITING_EXTERNAL = 'WAITING_EXTERNAL',
	BLOCKED = 'BLOCKED',
	COMPLETED = 'COMPLETED',
	SKIPPED = 'SKIPPED',
	REJECTED = 'REJECTED',
	CANCELLED = 'CANCELLED',
}

export const STAGE_PROGRESS_LABEL: Record<StageProgressStatus, string> = {
	[StageProgressStatus.NOT_STARTED]: 'Not Started',
	[StageProgressStatus.IN_PROGRESS]: 'In Progress',
	[StageProgressStatus.PENDING_APPROVAL]: 'Pending Approval',
	[StageProgressStatus.PENDING]: 'Pending',
	[StageProgressStatus.WAITING_FOR_INPUT]: 'Waiting for Input',
	[StageProgressStatus.WAITING_EXTERNAL]: 'Waiting External',
	[StageProgressStatus.BLOCKED]: 'Blocked',
	[StageProgressStatus.COMPLETED]: 'Completed',
	[StageProgressStatus.SKIPPED]: 'Skipped',
	[StageProgressStatus.REJECTED]: 'Rejected',
	[StageProgressStatus.CANCELLED]: 'Cancelled',
};

export const STAGE_PROGRESS_SEVERITY: Record<
	StageProgressStatus,
	ProgressStatus | DashboardProgressStatus | OverallStatusSeverity
> = {
	[StageProgressStatus.NOT_STARTED]: ProgressStatus.NOT_STARTED,
	[StageProgressStatus.IN_PROGRESS]: ProgressStatus.IN_PROGRESS,
	[StageProgressStatus.PENDING_APPROVAL]: OverallStatusSeverity.LIME,
	[StageProgressStatus.PENDING]: OverallStatusSeverity.LIME,
	[StageProgressStatus.WAITING_FOR_INPUT]: DashboardProgressStatus.WAITING_FOR_INPUT,
	[StageProgressStatus.WAITING_EXTERNAL]: DashboardProgressStatus.WAITING_FOR_INPUT,
	[StageProgressStatus.BLOCKED]: DashboardProgressStatus.BLOCKED,
	[StageProgressStatus.COMPLETED]: ProgressStatus.COMPLETED,
	[StageProgressStatus.SKIPPED]: ProgressStatus.SKIPPED,
	[StageProgressStatus.REJECTED]: OverallStatusSeverity.RED,
	[StageProgressStatus.CANCELLED]: OverallStatusSeverity.DARK_GREY,
};

export enum RequestAction {
	CONTINUE = 'CONTINUE',
	APPROVE = 'APPROVE',
	REJECT = 'REJECT',
	RETURN = 'RETURN',
	ENTER_CODE = 'ENTER_CODE',
	DOWNLOAD_PACKAGE = 'DOWNLOAD_PACKAGE',
}

/** Supervisor pending-approval actions when BE omits `availableActions`. */
export const PENDING_APPROVAL_ACTIONS: readonly RequestAction[] = [
	RequestAction.APPROVE,
	RequestAction.REJECT,
	RequestAction.RETURN,
];
