import { StageProgressStatus } from '../../site-creation-overview/site-creation-grid/constants';
import {
	PROCESS_STAGE_DISPLAY_LABEL,
	ProcessStageKey,
	StageDetailDTO,
} from '../../site-creation-overview/models';
import { SiteCreationStageWizardStep } from './site-creation-stage-wizard-step.model';
import { activeStageIndex, toStageWizardSteps } from './site-creation-stage-wizard.mapper';

const makeStage = (
	stageKey: ProcessStageKey,
	status: StageProgressStatus,
	overrides: Partial<StageDetailDTO> = {},
): StageDetailDTO => ({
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
	...overrides,
});

const makeStep = (wizardStatus: SiteCreationStageWizardStep['wizardStatus']): SiteCreationStageWizardStep => ({
	stageKey: 'LM_PROCESS',
	label: 'Step',
	icon: 'store',
	statusLabel: 'Label',
	wizardStatus,
	tooltip: '',
	canEnterCode: false,
});

describe('site-creation-stage-wizard.mapper', () => {
	const stages: StageDetailDTO[] = [
		makeStage('LM_PROCESS', StageProgressStatus.COMPLETED, {
			lastActionBy: 'Jane',
			lastActionAt: '2026-10-09T15:30:00Z',
			startedAt: '2026-10-02T17:55:00Z',
			completedAt: '2026-10-09T15:30:00Z',
		}),
		makeStage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED, {
			lastActionBy: 'System',
			lastActionAt: '2026-10-10T10:00:00Z',
			codeOrReference: 'CFIN-1',
			startedAt: '2026-10-09T15:30:00Z',
			completedAt: '2026-10-10T10:00:00Z',
		}),
		makeStage('SAP', StageProgressStatus.WAITING_FOR_INPUT, {
			lastActionBy: 'System',
			lastActionAt: '2026-10-10T10:00:00Z',
			whoNeedsToAct: 'Location Supervisor',
			startedAt: '2026-10-10T10:00:00Z',
		}),
		makeStage('GAMMA', StageProgressStatus.NOT_STARTED),
		makeStage('DONE', StageProgressStatus.NOT_STARTED),
	];

	it('maps five ordered stages with tooltips, icons and enter-code on waiting SAP', () => {
		const steps = toStageWizardSteps(stages);
		expect(steps).toHaveLength(5);
		expect(steps[0].wizardStatus).toBe('completed');
		expect(steps[0].icon).toBe('assignment');
		expect(steps[1].stageKey).toBe('PROFIT_COST_CENTRE');
		expect(steps[1].canEnterCode).toBe(false);
		expect(steps[2].stageKey).toBe('SAP');
		expect(steps[2].icon).toBe('dns');
		expect(steps[2].wizardStatus).toBe('active');
		expect(steps[2].canEnterCode).toBe(true);
		expect(steps[2].tooltip).toContain('Needs action: Location Supervisor');
		expect(steps[4].icon).toBe('task_alt');
	});

	it('selects the waiting stage as the active index', () => {
		expect(activeStageIndex(toStageWizardSteps(stages))).toBe(2);
	});

	describe('wizard status mapping', () => {
		it.each([
			[StageProgressStatus.COMPLETED, 'completed'],
			[StageProgressStatus.SKIPPED, 'completed'],
			[StageProgressStatus.BLOCKED, 'error'],
			[StageProgressStatus.IN_PROGRESS, 'active'],
			[StageProgressStatus.WAITING_FOR_INPUT, 'active'],
			[StageProgressStatus.NOT_STARTED, 'pending'],
			[StageProgressStatus.PENDING_APPROVAL, 'active'],
			[StageProgressStatus.REJECTED, 'error'],
			[StageProgressStatus.CANCELLED, 'error'],
		])('maps %s to %s', (status, expected) => {
			const [step] = toStageWizardSteps([makeStage('LM_PROCESS', status)]);
			expect(step.wizardStatus).toBe(expected);
		});

		it('exposes the human-readable status label', () => {
			const [step] = toStageWizardSteps([makeStage('LM_PROCESS', StageProgressStatus.IN_PROGRESS)]);
			expect(step.statusLabel).toBe('In Progress');
		});

		it('falls back to the raw status when no label exists', () => {
			const [step] = toStageWizardSteps([makeStage('LM_PROCESS', 'UNKNOWN' as StageProgressStatus)]);
			expect(step.statusLabel).toBe('UNKNOWN');
			expect(step.tooltip).toContain('Status: UNKNOWN');
		});
	});

	describe('missing stages', () => {
		it('defaults to Not Started with a minimal tooltip', () => {
			const steps = toStageWizardSteps([]);
			expect(steps.map(s => s.stageKey)).toEqual(['LM_PROCESS', 'PROFIT_COST_CENTRE', 'SAP', 'GAMMA', 'DONE']);
			steps.forEach(step => {
				expect(step.wizardStatus).toBe('pending');
				expect(step.statusLabel).toBe('Not Started');
				expect(step.tooltip).toBe(`${step.label}\nStatus: Not Started`);
			});
		});
	});

	describe('tooltip', () => {
		const tooltipFor = (overrides: Partial<StageDetailDTO>) =>
			toStageWizardSteps([makeStage('LM_PROCESS', StageProgressStatus.IN_PROGRESS, overrides)])[0].tooltip;

		it('omits optional lines when no details are present', () => {
			const lines = tooltipFor({}).split('\n');
			expect(lines).toHaveLength(2);
			expect(lines[1]).toBe('Status: In Progress');
		});

		it('shows last action with actor and formatted date', () => {
			const tooltip = tooltipFor({ lastActionBy: 'Jane', lastActionAt: '2026-10-09T15:30:00' });
			expect(tooltip).toContain('Last action: Jane — 2026-10-09 15:30');
		});

		it('shows last action with actor only', () => {
			const tooltip = tooltipFor({ lastActionBy: 'Jane' });
			expect(tooltip).toContain('Last action: Jane');
			expect(tooltip).not.toContain('—');
		});

		it('shows last action with date only', () => {
			const tooltip = tooltipFor({ lastActionAt: '2026-10-09T15:30:00' });
			expect(tooltip).toContain('Last action: 2026-10-09 15:30');
		});

		it('falls back to the raw value when the date cannot be formatted', () => {
			const tooltip = tooltipFor({ lastActionBy: 'Jane', lastActionAt: 'not-a-date' });
			expect(tooltip).toContain('Last action: Jane — not-a-date');
		});

		it('includes who needs to act', () => {
			expect(tooltipFor({ whoNeedsToAct: 'Supervisor' })).toContain('Needs action: Supervisor');
		});

		it('includes code / reference', () => {
			expect(tooltipFor({ codeOrReference: 'CFIN-1' })).toContain('Code / ref: CFIN-1');
		});

		it('includes the SNOW ticket', () => {
			expect(tooltipFor({ snowTicketId: 'INC123' })).toContain('SNOW: INC123');
		});

		it('orders all lines consistently', () => {
			const tooltip = tooltipFor({
				lastActionBy: 'Jane',
				lastActionAt: '2026-10-09T15:30:00',
				whoNeedsToAct: 'Supervisor',
				codeOrReference: 'REF',
				snowTicketId: 'INC1',
			});
			expect(tooltip.split('\n').slice(1)).toEqual([
				'Status: In Progress',
				'Last action: Jane — 2026-10-09 15:30',
				'Needs action: Supervisor',
				'Code / ref: REF',
				'SNOW: INC1',
			]);
		});
	});

	describe('canEnterCode', () => {
		const canEnter = (stage: ProcessStageKey, status: StageProgressStatus) =>
			toStageWizardSteps([makeStage(stage, status)]).find(s => s.stageKey === stage)!.canEnterCode;

		it.each(['PROFIT_COST_CENTRE', 'SAP', 'GAMMA'] as ProcessStageKey[])(
			'is true for %s when PENDING / WAITING_*',
			stage => {
				expect(canEnter(stage, StageProgressStatus.PENDING)).toBe(true);
				expect(canEnter(stage, StageProgressStatus.WAITING_FOR_INPUT)).toBe(true);
				expect(canEnter(stage, StageProgressStatus.WAITING_EXTERNAL)).toBe(true);
			},
		);

		it.each(['PROFIT_COST_CENTRE', 'SAP', 'GAMMA'] as ProcessStageKey[])(
			'is false for %s when IN_PROGRESS / COMPLETED / SKIPPED',
			stage => {
				expect(canEnter(stage, StageProgressStatus.IN_PROGRESS)).toBe(false);
				expect(canEnter(stage, StageProgressStatus.COMPLETED)).toBe(false);
				expect(canEnter(stage, StageProgressStatus.SKIPPED)).toBe(false);
			},
		);

		it('is false for LM_PROCESS / DONE', () => {
			expect(canEnter('LM_PROCESS', StageProgressStatus.WAITING_FOR_INPUT)).toBe(false);
			expect(canEnter('DONE', StageProgressStatus.WAITING_FOR_INPUT)).toBe(false);
		});
	});

	describe('activeStageIndex', () => {
		it('returns 0 for an empty list', () => {
			expect(activeStageIndex([])).toBe(0);
		});

		it('returns 0 when nothing is active or completed', () => {
			expect(activeStageIndex([makeStep('pending'), makeStep('pending')])).toBe(0);
		});

		it('returns the first active step', () => {
			expect(activeStageIndex([makeStep('completed'), makeStep('active'), makeStep('active')])).toBe(1);
		});

		it('returns the last completed step when none is active', () => {
			expect(
				activeStageIndex([makeStep('completed'), makeStep('completed'), makeStep('pending'), makeStep('pending')]),
			).toBe(1);
		});

		it('treats error (BLOCKED / REJECTED) as the current stage', () => {
			const steps = toStageWizardSteps([
				makeStage('LM_PROCESS', StageProgressStatus.COMPLETED),
				makeStage('PROFIT_COST_CENTRE', StageProgressStatus.BLOCKED),
			]);
			expect(steps[1].wizardStatus).toBe('error');
			expect(activeStageIndex(steps)).toBe(1);
		});
	});
});
