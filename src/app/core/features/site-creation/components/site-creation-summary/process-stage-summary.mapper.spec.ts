import { StageProgressStatus } from '../site-creation-overview/site-creation-grid/constants';
import { StageDetailDTO } from '../site-creation-overview/models';
import { ProgressStatus } from '../progress-tag';
import { toProcessStageSummarySections } from './process-stage-summary.mapper';

function stage(
	stageKey: StageDetailDTO['stageKey'],
	status: StageProgressStatus,
	partial: Partial<StageDetailDTO> = {},
): StageDetailDTO {
	return {
		stageKey,
		label: stageKey,
		status,
		lastActionBy: null,
		lastActionAt: null,
		whoNeedsToAct: null,
		codeOrReference: null,
		snowTicketId: null,
		startedAt: null,
		completedAt: null,
		...partial,
	};
}

describe('toProcessStageSummarySections', () => {
	it('returns only Approval details when LM is completed and downstream stages are open', () => {
		const sections = toProcessStageSummarySections({
			stages: [
				stage('LM_PROCESS', StageProgressStatus.COMPLETED),
				stage('PROFIT_COST_CENTRE', StageProgressStatus.WAITING_FOR_INPUT),
				stage('SAP', StageProgressStatus.NOT_STARTED),
			],
			externalByStage: {},
			operationsGrouping: 'Ops',
			wsrl1: '22',
			wsrl2: '2',
			wsrl3: '23;322;22',
		});

		expect(sections.map(s => s.id)).toEqual(['process-approval-details']);
		expect(sections[0].statusTag?.severity).toBe(ProgressStatus.COMPLETED);
		expect(sections[0].rows).toEqual([
			{ label: 'Operations Grouping', value: 'Ops' },
			{ label: 'WSRL 1', value: '22' },
			{ label: 'WSRL 2', value: '2' },
			{ label: 'WSRL 3', value: '23;322;22' },
		]);
	});

	it('stacks CFIN above Approval details when Profit / Cost Centre is completed', () => {
		const sections = toProcessStageSummarySections({
			stages: [
				stage('LM_PROCESS', StageProgressStatus.COMPLETED),
				stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED, {
					codeOrReference: 'CFIN-1',
					completedAt: '2026-11-12T10:00:00Z',
					label: 'Profit / Cost Centre',
				}),
				stage('SAP', StageProgressStatus.WAITING_FOR_INPUT),
			],
			externalByStage: {
				PROFIT_COST_CENTRE: { code: 'CFIN-1', entryDate: '2026-11-12' },
			},
			wsrl1: 'A',
		});

		expect(sections.map(s => s.id)).toEqual([
			'process-profit_cost_centre',
			'process-approval-details',
		]);
		expect(sections[0].title).toBe('Profit / Cost Centre');
		expect(sections[0].rows).toEqual([
			{ label: 'CFIN Site Code', value: 'CFIN-1' },
			{ label: 'Entry date', value: '11/12/2026' },
		]);
	});

	it('stacks SAP above Profit / Cost Centre and Approval details', () => {
		const sections = toProcessStageSummarySections({
			stages: [
				stage('LM_PROCESS', StageProgressStatus.COMPLETED),
				stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED, {
					codeOrReference: 'CFIN-1',
				}),
				stage('SAP', StageProgressStatus.COMPLETED, {
					codeOrReference: 'SAP-9',
					label: 'SAP Site',
				}),
				stage('GAMMA', StageProgressStatus.WAITING_FOR_INPUT),
			],
			externalByStage: {
				PROFIT_COST_CENTRE: { code: 'CFIN-1', entryDate: '2026-11-12' },
				SAP: { code: 'SAP-9', entryDate: '2026-11-15' },
			},
		});

		expect(sections.map(s => s.id)).toEqual([
			'process-sap',
			'process-profit_cost_centre',
			'process-approval-details',
		]);
		expect(sections[0].rows[0]).toEqual({ label: 'SAP Site Code', value: 'SAP-9' });
	});

	it('includes Gamma above SAP when Gamma is completed', () => {
		const sections = toProcessStageSummarySections({
			stages: [
				stage('LM_PROCESS', StageProgressStatus.COMPLETED),
				stage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
				stage('SAP', StageProgressStatus.COMPLETED),
				stage('GAMMA', StageProgressStatus.COMPLETED, {
					codeOrReference: 'G-1',
					label: 'Gamma Site',
				}),
			],
			externalByStage: {
				GAMMA: { code: 'G-1', entryDate: '2026-11-16' },
			},
		});

		expect(sections[0].id).toBe('process-gamma');
		expect(sections[0].rows[0]).toEqual({ label: 'Gamma Site Code', value: 'G-1' });
	});

	it('returns no sections before LM completes', () => {
		expect(
			toProcessStageSummarySections({
				stages: [stage('LM_PROCESS', StageProgressStatus.IN_PROGRESS)],
				externalByStage: {},
			}),
		).toEqual([]);
	});
});
