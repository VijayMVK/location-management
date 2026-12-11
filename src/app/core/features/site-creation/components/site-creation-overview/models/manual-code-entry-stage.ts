import { ProcessStageKey } from './site-creation-row.model';
import { StageProgressStatus } from '../site-creation-grid/constants';

/** Minimal stage shape used to pick the active MANUAL_CODE_ENTRY stage. */
export type ManualCodeStageRef = {
	stage: ProcessStageKey;
	status: StageProgressStatus;
};

/**
 * Downstream stages that use the shared Enter Code / package-download flow
 * (BR-SCW-01-26_04 Profit/CC, BR-SCW-01-26_05 SAP / Gamma).
 */
export const MANUAL_CODE_ENTRY_STAGES: readonly ProcessStageKey[] = [
	'PROFIT_COST_CENTRE',
	'SAP',
	'GAMMA',
];

export type ManualCodeEntryStageKey = 'PROFIT_COST_CENTRE' | 'SAP' | 'GAMMA';

export const MANUAL_CODE_ENTRY_STAGE_SET: ReadonlySet<ProcessStageKey> = new Set(
	MANUAL_CODE_ENTRY_STAGES,
);

export interface ManualCodeEntryStageConfig {
	codeLabel: string;
	codePlaceholder: string;
	packageFilename: (requestCode: string) => string;
	/** Aria / download button hint. */
	packageAriaLabel: string;
}

export const MANUAL_CODE_ENTRY_CONFIG: Record<ManualCodeEntryStageKey, ManualCodeEntryStageConfig> =
	{
		PROFIT_COST_CENTRE: {
			codeLabel: 'CFIN Site Code',
			codePlaceholder: 'Enter CFIN Code',
			packageFilename: requestCode => `CC-PC_${requestCode}.xlsx`,
			packageAriaLabel: 'Download Profit Cost Centre package',
		},
		SAP: {
			codeLabel: 'SAP Site Code',
			codePlaceholder: 'Enter SAP Site Code',
			packageFilename: requestCode => `SAP_${requestCode}.xlsx`,
			packageAriaLabel: 'Download SAP Site package',
		},
		GAMMA: {
			codeLabel: 'Gamma Site Code',
			codePlaceholder: 'Enter Gamma Site Code',
			packageFilename: requestCode => `Gamma_${requestCode}.xlsx`,
			packageAriaLabel: 'Download Gamma Site package',
		},
	};

/** Prior MANUAL_CODE_ENTRY stage whose code feeds the drill-in summary. */
export const PRIOR_MANUAL_CODE_STAGE: Partial<
	Record<ManualCodeEntryStageKey, ManualCodeEntryStageKey>
> = {
	SAP: 'PROFIT_COST_CENTRE',
	GAMMA: 'SAP',
};

export interface PriorStageSummaryLabels {
	codeLabel: string;
	entryDateLabel: string;
}

export const PRIOR_STAGE_SUMMARY_LABELS: Partial<
	Record<ManualCodeEntryStageKey, PriorStageSummaryLabels>
> = {
	SAP: { codeLabel: 'CFIN Site Code', entryDateLabel: 'CFIN Entry date' },
	GAMMA: { codeLabel: 'SAP Site Code', entryDateLabel: 'SAP Entry date' },
};

const OPEN_STATUSES: ReadonlySet<StageProgressStatus> = new Set([
	StageProgressStatus.PENDING,
	StageProgressStatus.WAITING_EXTERNAL,
	StageProgressStatus.WAITING_FOR_INPUT,
	StageProgressStatus.IN_PROGRESS,
]);

export function isManualCodeEntryStage(
	stageKey: ProcessStageKey,
): stageKey is ManualCodeEntryStageKey {
	return MANUAL_CODE_ENTRY_STAGE_SET.has(stageKey);
}

export function isManualCodeStageStatusOpen(status: StageProgressStatus | undefined): boolean {
	return (
		status === StageProgressStatus.PENDING ||
		status === StageProgressStatus.WAITING_EXTERNAL ||
		status === StageProgressStatus.WAITING_FOR_INPUT ||
		status === StageProgressStatus.IN_PROGRESS ||
		status === StageProgressStatus.COMPLETED
	);
}

/**
 * Active MANUAL_CODE_ENTRY stage for the drill-in external panel (guidance / Enter Code).
 * Only open stages — completed codes live in Summary; SKIPPED stages are ignored.
 */
export function resolveActiveManualCodeStage(
	stages: readonly ManualCodeStageRef[],
): ProcessStageKey | null {
	const byKey = new Map(stages.map(stage => [stage.stage, stage]));

	for (const stageKey of MANUAL_CODE_ENTRY_STAGES) {
		const status = byKey.get(stageKey)?.status;
		if (!status || status === StageProgressStatus.SKIPPED) {
			continue;
		}
		if (OPEN_STATUSES.has(status)) {
			return stageKey;
		}
	}

	return null;
}

export function manualCodeEntryConfig(
	stageKey: ProcessStageKey,
): ManualCodeEntryStageConfig | null {
	if (!isManualCodeEntryStage(stageKey)) {
		return null;
	}
	return MANUAL_CODE_ENTRY_CONFIG[stageKey];
}
