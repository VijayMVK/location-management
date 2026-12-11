import { ProcessStageDTO, ProcessStageKey, SiteCreationRowDTO } from './site-creation-row.model';
import { OverallStatus, StageProgressStatus } from '../site-creation-grid/constants';
import { SiteCreationRowWireDTO } from '../site-creation-grid/models';

/** One stage on `GET …/requests/{id}/overview` (TSD E4 / §8.3 tooltip). */
export interface StageDetailDTO {
	stageKey: ProcessStageKey;
	label: string;
	status: StageProgressStatus;
	lastActionBy: string | null;
	lastActionAt: string | null;
	/** Optional; present when BE sends actor hints for tooltips. */
	whoNeedsToAct: string | null;
	codeOrReference: string | null;
	/** Optional; used when marking SAP/Gamma complete. */
	snowTicketId: string | null;
	startedAt: string | null;
	completedAt: string | null;
}

/** Wire body for `GET …/requests/{requestCode}/overview`. */
export interface SiteCreationOverviewWireDTO {
	row: SiteCreationRowWireDTO;
	stages: StageDetailWireDTO[];
}

/** Wire stage on overview (`GET …/overview` `stages[]`). */
export interface StageDetailWireDTO {
	stageKey: string;
	label?: string;
	status: string;
	lastActionBy?: string | null;
	lastActionAt?: string | null;
	whoNeedsToAct?: string | null;
	codeOrReference?: string | null;
	snowTicketId?: string | null;
	startedAt?: string | null;
	completedAt?: string | null;
}

/** Hydrated overview used by the drill-in host. */
export interface SiteCreationOverviewDTO {
	row: SiteCreationRowDTO;
	stages: StageDetailDTO[];
}

export const PROCESS_STAGE_ORDER: ProcessStageKey[] = [
	'LM_PROCESS',
	'PROFIT_COST_CENTRE',
	'SAP',
	'GAMMA',
	'DONE',
];

export const PROCESS_STAGE_DISPLAY_LABEL: Record<ProcessStageKey, string> = {
	LM_PROCESS: 'LM Process',
	PROFIT_COST_CENTRE: 'Profit / Cost Centre',
	SAP: 'SAP Site',
	GAMMA: 'Gamma Site',
	DONE: 'Done',
};

export function stageDisplayLabel(stageKey: ProcessStageKey, label?: string | null): string {
	const trimmed = label?.trim();
	return trimmed || PROCESS_STAGE_DISPLAY_LABEL[stageKey];
}

/** Maps a dashboard `processStages[]` entry into overview stage detail shape. */
export function toStageDetailFromProcessStage(stage: ProcessStageDTO): StageDetailDTO {
	return {
		stageKey: stage.stageKey,
		label: stageDisplayLabel(stage.stageKey, stage.label),
		status: stage.status,
		lastActionBy: null,
		lastActionAt: null,
		whoNeedsToAct: null,
		codeOrReference: null,
		snowTicketId: null,
		startedAt: stage.startedAt ?? null,
		completedAt: stage.completedAt ?? null,
	};
}

/**
 * Prefer overview `stages[]` detail; fill gaps (e.g. DONE only on `row.processStages`)
 * from process stages so the wizard always has the five main-process steps.
 */
export function resolveOverviewStages(
	overviewStages: readonly StageDetailDTO[],
	processStages: readonly ProcessStageDTO[],
): StageDetailDTO[] {
	const overviewByKey = new Map(overviewStages.map(stage => [stage.stageKey, stage]));
	const processByKey = new Map(processStages.map(stage => [stage.stageKey, stage]));
	return PROCESS_STAGE_ORDER.map(stageKey => {
		const detail = overviewByKey.get(stageKey);
		if (detail) {
			return {
				...detail,
				label: stageDisplayLabel(stageKey, detail.label),
			};
		}
		const process = processByKey.get(stageKey);
		if (process) {
			return toStageDetailFromProcessStage(process);
		}
		return {
			stageKey,
			label: PROCESS_STAGE_DISPLAY_LABEL[stageKey],
			status: StageProgressStatus.NOT_STARTED,
			lastActionBy: null,
			lastActionAt: null,
			whoNeedsToAct: null,
			codeOrReference: null,
			snowTicketId: null,
			startedAt: null,
			completedAt: null,
		};
	});
}

function emptyStageDetail(
	stageKey: ProcessStageKey,
	status: StageProgressStatus,
): StageDetailDTO {
	return {
		stageKey,
		label: PROCESS_STAGE_DISPLAY_LABEL[stageKey],
		status,
		lastActionBy: null,
		lastActionAt: null,
		whoNeedsToAct: null,
		codeOrReference: null,
		snowTicketId: null,
		startedAt: null,
		completedAt: null,
	};
}

/**
 * POC fallback when `GET …/overview` is unavailable (e.g. 405) and the dashboard
 * row has no `processStages` either. Prefer {@link stagesFromDashboardProcessStages}.
 */
export const HARDCODED_POC_STAGES: readonly StageDetailDTO[] = [
	emptyStageDetail('LM_PROCESS', StageProgressStatus.IN_PROGRESS),
	emptyStageDetail('PROFIT_COST_CENTRE', StageProgressStatus.NOT_STARTED),
	emptyStageDetail('SAP', StageProgressStatus.NOT_STARTED),
	emptyStageDetail('GAMMA', StageProgressStatus.NOT_STARTED),
	emptyStageDetail('DONE', StageProgressStatus.NOT_STARTED),
];

/**
 * Temporary drill-in stages from the dashboard row while `GET …/overview` returns 405.
 *
 * Manual advance:
 * - LM COMPLETED → promote Profit / Cost Centre to WAITING_FOR_INPUT
 * - Profit / Cost Centre COMPLETED → promote SAP to WAITING_FOR_INPUT
 * - SAP COMPLETED → promote Gamma to WAITING_FOR_INPUT (never when SKIPPED)
 * so the wizard moves forward even if BE still sends the next stage as NOT_STARTED.
 */
export function stagesFromDashboardProcessStages(
	processStages: readonly ProcessStageDTO[] | null | undefined,
	overallStatus: OverallStatus | null | undefined,
): readonly StageDetailDTO[] {
	if (!processStages?.length) {
		return HARDCODED_POC_STAGES;
	}

	const byKey = new Map(processStages.map(stage => [stage.stageKey, stage]));
	const stages = PROCESS_STAGE_ORDER.map((stageKey): StageDetailDTO => {
		const src = byKey.get(stageKey);
		return {
			...emptyStageDetail(stageKey, src?.status ?? StageProgressStatus.NOT_STARTED),
			label: stageDisplayLabel(stageKey, src?.label),
			startedAt: src?.startedAt ?? null,
			completedAt: src?.completedAt ?? null,
		};
	});

	return advanceManualCodeStagesForPoc(stages, overallStatus);
}

function advanceManualCodeStagesForPoc(
	stages: readonly StageDetailDTO[],
	overallStatus: OverallStatus | null | undefined,
): readonly StageDetailDTO[] {
	const waiting =
		overallStatus === OverallStatus.WAITING_FOR_INPUT ||
		overallStatus === OverallStatus.APPROVED_IN_PROGRESS;
	if (!waiting) {
		return stages;
	}

	let next = stages;
	const lm = next.find(stage => stage.stageKey === 'LM_PROCESS');
	const pcc = next.find(stage => stage.stageKey === 'PROFIT_COST_CENTRE');
	if (
		lm?.status === StageProgressStatus.COMPLETED &&
		pcc &&
		(pcc.status === StageProgressStatus.NOT_STARTED ||
			pcc.status === StageProgressStatus.IN_PROGRESS)
	) {
		next = next.map(stage =>
			stage.stageKey === 'PROFIT_COST_CENTRE'
				? { ...stage, status: StageProgressStatus.WAITING_FOR_INPUT }
				: stage,
		);
	}

	const pccAfter = next.find(stage => stage.stageKey === 'PROFIT_COST_CENTRE');
	const sap = next.find(stage => stage.stageKey === 'SAP');
	if (
		pccAfter?.status === StageProgressStatus.COMPLETED &&
		sap &&
		(sap.status === StageProgressStatus.NOT_STARTED ||
			sap.status === StageProgressStatus.IN_PROGRESS)
	) {
		next = next.map(stage =>
			stage.stageKey === 'SAP'
				? { ...stage, status: StageProgressStatus.WAITING_FOR_INPUT }
				: stage,
		);
	}

	const sapAfter = next.find(stage => stage.stageKey === 'SAP');
	const gamma = next.find(stage => stage.stageKey === 'GAMMA');
	// Do not promote SKIPPED Gamma — ERP Type does not require it.
	if (
		sapAfter?.status === StageProgressStatus.COMPLETED &&
		gamma &&
		(gamma.status === StageProgressStatus.NOT_STARTED ||
			gamma.status === StageProgressStatus.IN_PROGRESS)
	) {
		next = next.map(stage =>
			stage.stageKey === 'GAMMA'
				? { ...stage, status: StageProgressStatus.WAITING_FOR_INPUT }
				: stage,
		);
	}

	return next;
}
