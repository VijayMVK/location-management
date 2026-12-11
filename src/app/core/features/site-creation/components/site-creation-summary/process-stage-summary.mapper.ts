import {
	ExternalStageDTO,
	MANUAL_CODE_ENTRY_CONFIG,
	ManualCodeEntryStageKey,
	PROCESS_STAGE_DISPLAY_LABEL,
	ProcessStageKey,
	StageDetailDTO,
} from '../site-creation-overview/models';
import { StageProgressStatus } from '../site-creation-overview/site-creation-grid/constants';
import { ProgressStatus, ProgressTagModel, PROGRESS_STATUS_ICON } from '../progress-tag';
import { formatSummaryDate, formatSummaryValue } from './constants';
import { SummaryRow, SummarySection } from './models';

const STAGE_SUMMARY_ICON: Record<ManualCodeEntryStageKey | 'APPROVAL_DETAILS', string> = {
	APPROVAL_DETAILS: 'fact_check',
	PROFIT_COST_CENTRE: 'account_balance',
	SAP: 'dns',
	GAMMA: 'store',
};

const COMPLETED_TAG: ProgressTagModel = {
	label: 'Completed',
	severity: ProgressStatus.COMPLETED,
	icon: PROGRESS_STATUS_ICON[ProgressStatus.COMPLETED],
};

const APPROVAL_ENRICHMENT_LABELS = [
	'WSRL 1',
	'WSRL 2',
	'WSRL 3',
	'Operations Grouping',
] as const;

export const SUMMARY_APPROVAL_FIELD_LABELS: readonly string[] = [...APPROVAL_ENRICHMENT_LABELS];

export interface ProcessStageSummarySource {
	stages: readonly StageDetailDTO[];
	/** Completed MANUAL_CODE_ENTRY payloads keyed by stage. */
	externalByStage: Partial<Record<ManualCodeEntryStageKey, ExternalStageDTO | null>>;
	/** Enrichment fields used for the Approval details section. */
	operationsGrouping?: string | null;
	wsrl1?: string | null;
	wsrl2?: string | null;
	wsrl3?: string | null;
}

/**
 * Drill-in leading sections (newest completed stage first), above Company Selection:
 * Gamma → SAP → Profit/CC (CFIN) → Approval details (WSRLs).
 */
export function toProcessStageSummarySections(
	source: ProcessStageSummarySource,
): SummarySection[] {
	const byKey = new Map(source.stages.map(stage => [stage.stageKey, stage]));
	const sections: SummarySection[] = [];

	const gamma = byKey.get('GAMMA');
	if (gamma?.status === StageProgressStatus.COMPLETED) {
		sections.push(
			codeStageSection('GAMMA', gamma, source.externalByStage.GAMMA ?? null),
		);
	}

	const sap = byKey.get('SAP');
	if (sap?.status === StageProgressStatus.COMPLETED) {
		sections.push(codeStageSection('SAP', sap, source.externalByStage.SAP ?? null));
	}

	const pcc = byKey.get('PROFIT_COST_CENTRE');
	if (pcc?.status === StageProgressStatus.COMPLETED) {
		sections.push(
			codeStageSection(
				'PROFIT_COST_CENTRE',
				pcc,
				source.externalByStage.PROFIT_COST_CENTRE ?? null,
			),
		);
	}

	const lm = byKey.get('LM_PROCESS');
	if (lm?.status === StageProgressStatus.COMPLETED) {
		sections.push(approvalDetailsSection(source));
	}

	return sections;
}

function codeStageSection(
	stageKey: ManualCodeEntryStageKey,
	overview: StageDetailDTO,
	external: ExternalStageDTO | null,
): SummarySection {
	const config = MANUAL_CODE_ENTRY_CONFIG[stageKey];
	const code = external?.code || overview.codeOrReference || null;
	const entryDate =
		external?.entryDate || external?.completedAt || overview.completedAt || null;
	const rows: SummaryRow[] = [
		{ label: config.codeLabel, value: formatSummaryValue(code) },
		{ label: 'Entry date', value: formatSummaryDate(entryDate) },
	];
	return {
		id: `process-${stageKey.toLowerCase()}`,
		title: overview.label?.trim() || PROCESS_STAGE_DISPLAY_LABEL[stageKey],
		icon: STAGE_SUMMARY_ICON[stageKey],
		rows,
		emptyMessage: 'Not completed yet.',
		showActions: false,
		statusTag: COMPLETED_TAG,
	};
}

function approvalDetailsSection(source: ProcessStageSummarySource): SummarySection {
	return {
		id: 'process-approval-details',
		title: 'Approval details',
		icon: STAGE_SUMMARY_ICON.APPROVAL_DETAILS,
		rows: [
			{
				label: 'Operations Grouping',
				value: formatSummaryValue(source.operationsGrouping ?? null),
			},
			{ label: 'WSRL 1', value: formatSummaryValue(source.wsrl1 ?? null) },
			{ label: 'WSRL 2', value: formatSummaryValue(source.wsrl2 ?? null) },
			{ label: 'WSRL 3', value: formatSummaryValue(source.wsrl3 ?? null) },
		],
		emptyMessage: 'Not completed yet.',
		showActions: false,
		statusTag: COMPLETED_TAG,
	};
}

export { formatSummaryDate as formatStageDate } from './constants';

export function isProcessStageCompleted(
	stages: readonly StageDetailDTO[],
	stageKey: ProcessStageKey,
): boolean {
	return stages.some(
		stage =>
			stage.stageKey === stageKey && stage.status === StageProgressStatus.COMPLETED,
	);
}
