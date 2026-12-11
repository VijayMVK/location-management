import { OverallStatus, StageProgressStatus } from '../site-creation-grid/constants';
import { ProcessStageDTO } from './site-creation-row.model';
import {
	HARDCODED_POC_STAGES,
	stagesFromDashboardProcessStages,
} from './site-creation-overview.model';

function stage(
	stageKey: ProcessStageDTO['stageKey'],
	status: StageProgressStatus,
	partial: Partial<ProcessStageDTO> = {},
): ProcessStageDTO {
	return {
		stageKey,
		label: stageKey,
		status,
		startedAt: null,
		completedAt: null,
		...partial,
	};
}

describe('stagesFromDashboardProcessStages', () => {
	it('returns hardcoded POC stages when processStages is empty', () => {
		expect(stagesFromDashboardProcessStages([], OverallStatus.DRAFT)).toEqual(HARDCODED_POC_STAGES);
		expect(stagesFromDashboardProcessStages(null, null)).toEqual(HARDCODED_POC_STAGES);
		expect(stagesFromDashboardProcessStages(undefined, undefined)).toEqual(HARDCODED_POC_STAGES);
	});

	it('maps dashboard process stages into ordered StageDetailDTOs', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED, {
				startedAt: '2026-10-01T00:00:00Z',
				completedAt: '2026-10-02T00:00:00Z',
			}),
			stage('SAP', StageProgressStatus.IN_PROGRESS, { startedAt: '2026-10-03T00:00:00Z' }),
		];

		const result = stagesFromDashboardProcessStages(processStages, OverallStatus.DRAFT);

		expect(result.map(s => s.stageKey)).toEqual([
			'LM_PROCESS',
			'PROFIT_COST_CENTRE',
			'SAP',
			'GAMMA',
			'DONE',
		]);
		expect(result[0].status).toBe(StageProgressStatus.COMPLETED);
		expect(result[0].startedAt).toBe('2026-10-01T00:00:00Z');
		expect(result[0].completedAt).toBe('2026-10-02T00:00:00Z');
		expect(result[1].status).toBe(StageProgressStatus.NOT_STARTED);
		expect(result[2].status).toBe(StageProgressStatus.IN_PROGRESS);
		expect(result[2].startedAt).toBe('2026-10-03T00:00:00Z');
	});

	it('does not promote PC/CC when overall status is not waiting', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.NOT_STARTED),
		];

		const result = stagesFromDashboardProcessStages(processStages, OverallStatus.PENDING_APPROVAL);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.NOT_STARTED,
		);
	});

	it('does not promote PC/CC when LM is not completed', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.IN_PROGRESS),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.NOT_STARTED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.NOT_STARTED,
		);
	});

	it('promotes PC/CC to WAITING_FOR_INPUT when LM completed and overall WAITING_FOR_INPUT', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.NOT_STARTED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.WAITING_FOR_INPUT,
		);
	});

	it('promotes PC/CC when overall APPROVED_IN_PROGRESS and PC/CC is IN_PROGRESS', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.IN_PROGRESS),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.APPROVED_IN_PROGRESS,
		);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.WAITING_FOR_INPUT,
		);
	});

	it('does not promote PC/CC when it is already WAITING_EXTERNAL', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.WAITING_EXTERNAL),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.WAITING_EXTERNAL,
		);
	});

	it('does not promote PC/CC when it is already COMPLETED', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.APPROVED_IN_PROGRESS,
		);
		expect(result.find(s => s.stageKey === 'PROFIT_COST_CENTRE')?.status).toBe(
			StageProgressStatus.COMPLETED,
		);
	});

	it('promotes SAP to WAITING_FOR_INPUT when PC/CC is COMPLETED', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
			stage('SAP', StageProgressStatus.NOT_STARTED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'SAP')?.status).toBe(
			StageProgressStatus.WAITING_FOR_INPUT,
		);
	});

	it('does not promote SAP when it is already WAITING_EXTERNAL', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
			stage('SAP', StageProgressStatus.WAITING_EXTERNAL),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'SAP')?.status).toBe(
			StageProgressStatus.WAITING_EXTERNAL,
		);
	});

	it('promotes Gamma to WAITING_FOR_INPUT when SAP is COMPLETED', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
			stage('SAP', StageProgressStatus.COMPLETED),
			stage('GAMMA', StageProgressStatus.NOT_STARTED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'GAMMA')?.status).toBe(
			StageProgressStatus.WAITING_FOR_INPUT,
		);
	});

	it('does not promote SKIPPED Gamma after SAP completes', () => {
		const processStages: ProcessStageDTO[] = [
			stage('LM_PROCESS', StageProgressStatus.COMPLETED),
			stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
			stage('SAP', StageProgressStatus.COMPLETED),
			stage('GAMMA', StageProgressStatus.SKIPPED),
		];

		const result = stagesFromDashboardProcessStages(
			processStages,
			OverallStatus.WAITING_FOR_INPUT,
		);
		expect(result.find(s => s.stageKey === 'GAMMA')?.status).toBe(StageProgressStatus.SKIPPED);
	});
});
