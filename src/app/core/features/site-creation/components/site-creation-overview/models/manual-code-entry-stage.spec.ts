import { StageProgressStatus } from '../site-creation-grid/constants';
import {
	manualCodeEntryConfig,
	PRIOR_MANUAL_CODE_STAGE,
	resolveActiveManualCodeStage,
} from './manual-code-entry-stage';

describe('manual-code-entry-stage', () => {
	describe('resolveActiveManualCodeStage', () => {
		it('returns null when no MANUAL_CODE_ENTRY stages are present', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'LM_PROCESS', status: StageProgressStatus.COMPLETED },
				]),
			).toBeNull();
		});

		it('prefers the first open (non-completed) MANUAL_CODE_ENTRY stage', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'PROFIT_COST_CENTRE', status: StageProgressStatus.WAITING_FOR_INPUT },
					{ stage: 'SAP', status: StageProgressStatus.NOT_STARTED },
					{ stage: 'GAMMA', status: StageProgressStatus.NOT_STARTED },
				]),
			).toBe('PROFIT_COST_CENTRE');
		});

		it('selects SAP when Profit / Cost Centre is completed and SAP is waiting', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'PROFIT_COST_CENTRE', status: StageProgressStatus.COMPLETED },
					{ stage: 'SAP', status: StageProgressStatus.WAITING_FOR_INPUT },
					{ stage: 'GAMMA', status: StageProgressStatus.NOT_STARTED },
				]),
			).toBe('SAP');
		});

		it('selects Gamma when SAP is completed and Gamma is waiting', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'PROFIT_COST_CENTRE', status: StageProgressStatus.COMPLETED },
					{ stage: 'SAP', status: StageProgressStatus.COMPLETED },
					{ stage: 'GAMMA', status: StageProgressStatus.WAITING_FOR_INPUT },
				]),
			).toBe('GAMMA');
		});

		it('ignores SKIPPED Gamma and returns null when no open stage remains', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'PROFIT_COST_CENTRE', status: StageProgressStatus.COMPLETED },
					{ stage: 'SAP', status: StageProgressStatus.COMPLETED },
					{ stage: 'GAMMA', status: StageProgressStatus.SKIPPED },
				]),
			).toBeNull();
		});

		it('returns null when all MANUAL_CODE_ENTRY stages are completed (Done — summary only)', () => {
			expect(
				resolveActiveManualCodeStage([
					{ stage: 'PROFIT_COST_CENTRE', status: StageProgressStatus.COMPLETED },
					{ stage: 'SAP', status: StageProgressStatus.COMPLETED },
					{ stage: 'GAMMA', status: StageProgressStatus.COMPLETED },
				]),
			).toBeNull();
		});
	});

	describe('PRIOR_MANUAL_CODE_STAGE', () => {
		it('maps SAP → Profit/CC and Gamma → SAP', () => {
			expect(PRIOR_MANUAL_CODE_STAGE.SAP).toBe('PROFIT_COST_CENTRE');
			expect(PRIOR_MANUAL_CODE_STAGE.GAMMA).toBe('SAP');
			expect(PRIOR_MANUAL_CODE_STAGE.PROFIT_COST_CENTRE).toBeUndefined();
		});
	});

	describe('manualCodeEntryConfig', () => {
		it('returns CFIN labels for Profit / Cost Centre', () => {
			expect(manualCodeEntryConfig('PROFIT_COST_CENTRE')?.codeLabel).toBe('CFIN Site Code');
			expect(manualCodeEntryConfig('PROFIT_COST_CENTRE')?.packageFilename('SCR-1')).toBe(
				'CC-PC_SCR-1.xlsx',
			);
		});

		it('returns SAP Site Code labels for SAP', () => {
			expect(manualCodeEntryConfig('SAP')?.codeLabel).toBe('SAP Site Code');
			expect(manualCodeEntryConfig('SAP')?.packageFilename('SCR-1')).toBe('SAP_SCR-1.xlsx');
		});

		it('returns Gamma Site Code labels for Gamma', () => {
			expect(manualCodeEntryConfig('GAMMA')?.codeLabel).toBe('Gamma Site Code');
			expect(manualCodeEntryConfig('GAMMA')?.packageFilename('SCR-1')).toBe('Gamma_SCR-1.xlsx');
		});

		it('returns null for non MANUAL_CODE_ENTRY stages', () => {
			expect(manualCodeEntryConfig('LM_PROCESS')).toBeNull();
			expect(manualCodeEntryConfig('DONE')).toBeNull();
		});
	});
});
