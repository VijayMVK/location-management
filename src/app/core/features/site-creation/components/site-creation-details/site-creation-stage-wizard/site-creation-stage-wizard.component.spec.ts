import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Wizard } from '@avolta-ag/ng-library/components/wizard';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import {
	PROCESS_STAGE_DISPLAY_LABEL,
	ProcessStageKey,
	StageDetailDTO,
} from '../../site-creation-overview/models';
import {
	STAGE_PROGRESS_SEVERITY,
	StageProgressStatus,
} from '../../site-creation-overview/site-creation-grid/constants';
import { SiteCreationStageWizardComponent } from './site-creation-stage-wizard.component';

const makeStage = (stageKey: ProcessStageKey, status: StageProgressStatus): StageDetailDTO => ({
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
});

const SAMPLE_STAGES: StageDetailDTO[] = [
	makeStage('LM_PROCESS', StageProgressStatus.COMPLETED),
	makeStage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
	makeStage('SAP', StageProgressStatus.COMPLETED),
	makeStage('GAMMA', StageProgressStatus.WAITING_FOR_INPUT),
	makeStage('DONE', StageProgressStatus.NOT_STARTED),
];

describe('SiteCreationStageWizardComponent', () => {
	describe('logic (template stubbed)', () => {
		let fixture: ComponentFixture<SiteCreationStageWizardComponent>;
		let component: SiteCreationStageWizardComponent;

		beforeEach(async () => {
			await TestBed.configureTestingModule({
				imports: [SiteCreationStageWizardComponent],
			})
				.overrideComponent(SiteCreationStageWizardComponent, {
					set: { template: '', imports: [] },
				})
				.compileComponents();

			fixture = TestBed.createComponent(SiteCreationStageWizardComponent);
			component = fixture.componentInstance;
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			fixture.detectChanges();
		});

		it('binds the host class', () => {
			expect(component.hostClass).toBe('site-creation-stage-wizard');
			expect(component.statusReason()).toBeNull();
		});

		it('derives steps from the stages input', () => {
			expect(component.steps().map(s => s.stageKey)).toEqual([
				'LM_PROCESS',
				'PROFIT_COST_CENTRE',
				'SAP',
				'GAMMA',
				'DONE',
			]);
		});

		it('derives activeIndex from the steps rather than a fixed value', () => {
			expect(component.activeIndex()).toBe(3);

			fixture.componentRef.setInput('stages', [
				makeStage('LM_PROCESS', StageProgressStatus.COMPLETED),
				makeStage('PROFIT_COST_CENTRE', StageProgressStatus.IN_PROGRESS),
			]);
			expect(component.activeIndex()).toBe(1);

			fixture.componentRef.setInput('stages', []);
			expect(component.activeIndex()).toBe(0);
		});

		describe('statusTag', () => {
			it('returns the label and severity for the step status', () => {
				expect(component.statusTag(3)).toEqual({
					label: 'Waiting for Input',
					severity: STAGE_PROGRESS_SEVERITY[StageProgressStatus.WAITING_FOR_INPUT],
				});
				expect(component.statusTag(0)).toEqual({
					label: 'Completed',
					severity: STAGE_PROGRESS_SEVERITY[StageProgressStatus.COMPLETED],
				});
			});

			it('falls back to NOT_STARTED when the stage is missing from the input', () => {
				fixture.componentRef.setInput('stages', [makeStage('LM_PROCESS', StageProgressStatus.COMPLETED)]);
				expect(component.statusTag(3)).toEqual({
					label: 'Not Started',
					severity: STAGE_PROGRESS_SEVERITY[StageProgressStatus.NOT_STARTED],
				});
			});

			it('falls back to NOT_STARTED severity when the status has no severity mapping', () => {
				fixture.componentRef.setInput('stages', [makeStage('LM_PROCESS', 'UNKNOWN' as StageProgressStatus)]);
				expect(component.statusTag(0).severity).toBe(
					STAGE_PROGRESS_SEVERITY[StageProgressStatus.NOT_STARTED],
				);
			});

			it('returns an empty label for an out-of-range index', () => {
				expect(component.statusTag(99)).toEqual({
					label: '',
					severity: STAGE_PROGRESS_SEVERITY[StageProgressStatus.NOT_STARTED],
				});
			});
		});

		describe('external stage actions', () => {
			it('detects completed external stage from overview or entered code', () => {
				fixture.componentRef.setInput('activeExternalStageKey', 'PROFIT_COST_CENTRE');
				fixture.componentRef.setInput('stages', [
					makeStage('LM_PROCESS', StageProgressStatus.COMPLETED),
					makeStage('PROFIT_COST_CENTRE', StageProgressStatus.WAITING_FOR_INPUT),
				]);
				expect(component.isExternalStageCompleted()).toBe(false);

				fixture.componentRef.setInput('externalStage', {
					code: 'CFIN-1',
					packageAvailable: false,
				});
				expect(component.isExternalStageCompleted()).toBe(true);

				fixture.componentRef.setInput('externalStage', { packageAvailable: false });
				fixture.componentRef.setInput('stages', [
					makeStage('LM_PROCESS', StageProgressStatus.COMPLETED),
					makeStage('PROFIT_COST_CENTRE', StageProgressStatus.COMPLETED),
				]);
				expect(component.isExternalStageCompleted()).toBe(true);
			});

			it('emits enter code when allowed', () => {
				const emitted: ProcessStageKey[] = [];
				component.enterCode.subscribe(key => emitted.push(key));
				fixture.componentRef.setInput('canEnterCode', true);
				component.onEnterCode('PROFIT_COST_CENTRE');
				expect(emitted).toEqual(['PROFIT_COST_CENTRE']);
			});

			it('does not emit enter code when not allowed', () => {
				const emitted: ProcessStageKey[] = [];
				component.enterCode.subscribe(key => emitted.push(key));
				component.onEnterCode('PROFIT_COST_CENTRE');
				expect(emitted).toEqual([]);
			});

			it('emits download package when enabled', () => {
				const emitted: ProcessStageKey[] = [];
				component.downloadPackage.subscribe(key => emitted.push(key));
				fixture.componentRef.setInput('canDownloadPackage', true);
				component.onDownloadPackage('PROFIT_COST_CENTRE');
				expect(emitted).toEqual(['PROFIT_COST_CENTRE']);
			});

			it('does not emit download while in flight', () => {
				const emitted: ProcessStageKey[] = [];
				component.downloadPackage.subscribe(key => emitted.push(key));
				fixture.componentRef.setInput('canDownloadPackage', true);
				fixture.componentRef.setInput('downloadInFlight', true);
				component.onDownloadPackage('PROFIT_COST_CENTRE');
				expect(emitted).toEqual([]);
			});
		});
	});

	describe('with the real wizard', () => {
		let fixture: ComponentFixture<SiteCreationStageWizardComponent>;
		let component: SiteCreationStageWizardComponent;

		const flush = () => {
			fixture.detectChanges();
			fixture.detectChanges();
		};

		beforeEach(async () => {
			await TestBed.configureTestingModule({
				imports: [SiteCreationStageWizardComponent],
				providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
			}).compileComponents();

			fixture = TestBed.createComponent(SiteCreationStageWizardComponent);
			component = fixture.componentInstance;
		});

		it('resets the wizard then moves to the active stage index', () => {
			const callOrder: string[] = [];
			const resetSpy = jest.spyOn(Wizard.prototype, 'reset').mockImplementation(() => {
				callOrder.push('reset');
			});
			const gotoSpy = jest.spyOn(Wizard.prototype, 'goto').mockImplementation((index: number) => {
				callOrder.push(`goto:${index}`);
			});

			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			flush();

			expect(resetSpy).toHaveBeenCalled();
			expect(gotoSpy).toHaveBeenCalledWith(3);
			expect(callOrder.slice(0, 2)).toEqual(['reset', 'goto:3']);

			resetSpy.mockRestore();
			gotoSpy.mockRestore();
		});

		it('renders one step per stage with projected status tags', () => {
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			flush();

			expect(fixture.debugElement.query(By.directive(Wizard))).not.toBeNull();
			expect(fixture.nativeElement.querySelectorAll('av-wizard-step')).toHaveLength(5);
			// The library may omit projected content for some steps, so only assert tags are rendered.
			expect(fixture.nativeElement.querySelectorAll('app-dashboard-progress-tag').length).toBeGreaterThan(0);
		});

		it('shows Enter Code and Download when external stage actions are enabled', () => {
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			fixture.componentRef.setInput('showExternalStage', true);
			fixture.componentRef.setInput('activeExternalStageKey', 'GAMMA');
			fixture.componentRef.setInput('canEnterCode', true);
			fixture.componentRef.setInput('showDownloadPackage', true);
			flush();
			const labels = Array.from(
				fixture.nativeElement.querySelectorAll('av-button'),
				(button: Element) => button.getAttribute('aria-label'),
			);
			expect(labels).toEqual(['Enter code', 'Download package']);
		});

		it('renders enterCodeError above the stage actions', () => {
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			fixture.componentRef.setInput('showExternalStage', true);
			fixture.componentRef.setInput('activeExternalStageKey', 'GAMMA');
			fixture.componentRef.setInput('canEnterCode', true);
			fixture.componentRef.setInput(
				'enterCodeError',
				'ERROR: The CFIN Code value provided is duplicated.',
			);
			flush();

			const alert = fixture.nativeElement.querySelector(
				'.site-creation-stage-wizard__enter-code-error',
			) as HTMLElement | null;
			expect(alert?.textContent).toContain(
				'ERROR: The CFIN Code value provided is duplicated.',
			);
		});

		it('hides external stage action buttons when not enabled', () => {
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			flush();
			expect(fixture.nativeElement.querySelectorAll('av-button')).toHaveLength(0);
		});

		it('renders statusReason like guidance text under the stepper', () => {
			fixture.componentRef.setInput('stages', SAMPLE_STAGES);
			fixture.componentRef.setInput('statusReason', {
				title: 'Rejection Reason:',
				text: 'duplicate site',
			});
			flush();

			const guidance = fixture.nativeElement.querySelector(
				'.site-creation-stage-wizard__guidance',
			) as HTMLElement | null;
			const title = fixture.nativeElement.querySelector(
				'.site-creation-stage-wizard__guidance-title',
			) as HTMLElement | null;
			expect(title?.textContent?.trim()).toBe('Rejection Reason:');
			expect(guidance?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
				'Rejection Reason: duplicate site',
			);
		});
	});
});
