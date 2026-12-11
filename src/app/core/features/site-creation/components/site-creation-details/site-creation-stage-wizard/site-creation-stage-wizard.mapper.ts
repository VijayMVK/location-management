import { formatDate } from '@angular/common';
import { WizardStepStatusType } from '@avolta-ag/ng-library/components/wizard/wizard-types';
import {
	PROCESS_STAGE_ORDER,
	ProcessStageKey,
	StageDetailDTO,
	stageDisplayLabel,
} from '../../site-creation-overview/models';
import {
	STAGE_PROGRESS_LABEL,
	StageProgressStatus,
} from '../../site-creation-overview/site-creation-grid/constants';
import { SiteCreationStageWizardStep } from './site-creation-stage-wizard-step.model';

/** Stage indicator icons (av-wizard-step `icon` replaces the step number). */
const STAGE_ICON: Record<ProcessStageKey, string> = {
	LM_PROCESS: 'assignment',
	PROFIT_COST_CENTRE: 'account_balance',
	SAP: 'dns',
	GAMMA: 'store',
	DONE: 'task_alt',
};

const CURRENT_STATUSES: ReadonlySet<StageProgressStatus> = new Set([
	StageProgressStatus.IN_PROGRESS,
	StageProgressStatus.PENDING,
	StageProgressStatus.WAITING_FOR_INPUT,
	StageProgressStatus.WAITING_EXTERNAL,
	StageProgressStatus.PENDING_APPROVAL,
	StageProgressStatus.BLOCKED,
]);

/** Maps overview stages → horizontal read-only wizard steps with tooltip text. */
export function toStageWizardSteps(stages: readonly StageDetailDTO[]): SiteCreationStageWizardStep[] {
	const byKey = new Map(stages.map(stage => [stage.stageKey, stage]));
	return PROCESS_STAGE_ORDER.map(stageKey => {
		const detail = byKey.get(stageKey);
		const status = detail?.status ?? StageProgressStatus.NOT_STARTED;
		const label = stageDisplayLabel(stageKey, detail?.label);
		return {
			stageKey,
			label,
			icon: STAGE_ICON[stageKey],
			statusLabel: STAGE_PROGRESS_LABEL[status] ?? String(status),
			wizardStatus: toWizardStatus(status),
			tooltip: buildStageTooltip(label, detail),
			canEnterCode: canEnterStageCode(stageKey, status),
		};
	});
}

export function activeStageIndex(steps: readonly SiteCreationStageWizardStep[]): number {
	const current = steps.findIndex(
		step => step.wizardStatus === 'active' || step.wizardStatus === 'error',
	);
	if (current >= 0) {
		return current;
	}
	let lastCompleted = -1;
	for (let index = 0; index < steps.length; index++) {
		if (steps[index].wizardStatus === 'completed') {
			lastCompleted = index;
		}
	}
	return Math.max(lastCompleted, 0);
}

function toWizardStatus(status: StageProgressStatus): WizardStepStatusType {
	if (status === StageProgressStatus.COMPLETED || status === StageProgressStatus.SKIPPED) {
		return 'completed';
	}
	if (
		status === StageProgressStatus.BLOCKED ||
		status === StageProgressStatus.REJECTED ||
		status === StageProgressStatus.CANCELLED
	) {
		return 'error';
	}
	if (CURRENT_STATUSES.has(status)) {
		return 'active';
	}
	return 'pending';
}

/**
 * MANUAL_CODE_ENTRY stages that host the shared Enter Code action.
 * Visibility is also gated by `availableActions` (ENTER_CODE) on the drill-in host.
 * SKIPPED Gamma (ERP Type does not require Gamma) is handled by overview status.
 */
const ENTER_CODE_STAGES: ReadonlySet<ProcessStageKey> = new Set([
	'PROFIT_COST_CENTRE',
	'SAP',
	'GAMMA',
]);

function canEnterStageCode(stageKey: ProcessStageKey, status: StageProgressStatus): boolean {
	return (
		ENTER_CODE_STAGES.has(stageKey) &&
		(status === StageProgressStatus.PENDING ||
			status === StageProgressStatus.WAITING_FOR_INPUT ||
			status === StageProgressStatus.WAITING_EXTERNAL)
	);
}

function buildStageTooltip(stageLabel: string, detail: StageDetailDTO | undefined): string {
	if (!detail) {
		return `${stageLabel}\nStatus: Not Started`;
	}
	const lines = [
		stageLabel,
		`Status: ${STAGE_PROGRESS_LABEL[detail.status] ?? detail.status}`,
	];
	if (detail.lastActionBy || detail.lastActionAt) {
		const when = detail.lastActionAt ? formatLocalDateTime(detail.lastActionAt) : '';
		lines.push(
			`Last action: ${[detail.lastActionBy, when].filter(Boolean).join(' — ')}`,
		);
	}
	if (detail.whoNeedsToAct) {
		lines.push(`Needs action: ${detail.whoNeedsToAct}`);
	}
	if (detail.codeOrReference) {
		lines.push(`Code / ref: ${detail.codeOrReference}`);
	}
	if (detail.snowTicketId) {
		lines.push(`SNOW: ${detail.snowTicketId}`);
	}
	return lines.join('\n');
}

function formatLocalDateTime(iso: string): string {
	try {
		return formatDate(iso, 'yyyy-MM-dd HH:mm', 'en-US');
	} catch {
		return iso;
	}
}
