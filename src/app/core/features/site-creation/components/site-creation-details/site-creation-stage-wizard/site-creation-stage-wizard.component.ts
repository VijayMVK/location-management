import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	input,
	output,
	untracked,
	viewChild,
	viewChildren,
	ViewEncapsulation,
} from '@angular/core';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { Wizard, WizardStep } from '@avolta-ag/ng-library/components/wizard';
import {
	ExternalStageDTO,
	ProcessStageKey,
	StageDetailDTO,
} from '../../site-creation-overview/models';
import { DashboardProgressTagComponent } from '../../site-creation-overview/dashboard-progress-tag/dashboard-progress-tag.component';
import {
	STAGE_PROGRESS_SEVERITY,
	StageProgressStatus,
} from '../../site-creation-overview/site-creation-grid/constants';
import { formatStageDate } from '../../site-creation-summary/process-stage-summary.mapper';
import { activeStageIndex, toStageWizardSteps } from './site-creation-stage-wizard.mapper';

@Component({
	selector: 'app-site-creation-stage-wizard',
	standalone: true,
	imports: [Wizard, WizardStep, Tooltip, Button, Alert, DashboardProgressTagComponent],
	templateUrl: './site-creation-stage-wizard.component.html',
	styleUrl: './site-creation-stage-wizard.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationStageWizardComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-stage-wizard';

	readonly stages = input.required<readonly StageDetailDTO[]>();

	/**
	 * Return / reject reason from overview (`returnReason` / `rejectionReason`).
	 * Shown under the stepper like external-stage guidance text; title is bold.
	 */
	readonly statusReason = input<{ title: string; text: string } | null>(null);

	/** Shared MANUAL_CODE_ENTRY action (Profit / Cost Centre, SAP, Gamma). */
	readonly canEnterCode = input(false);
	readonly enterCodeInFlight = input(false);
	/** Enter Code API failure — shown above the stage action buttons. */
	readonly enterCodeError = input<string | null>(null);
	readonly enterCode = output<ProcessStageKey>();
	readonly enterCodeErrorDismissed = output<void>();

	/** Stage GET payload; null when hidden (403/404) or not loaded. */
	readonly externalStage = input<ExternalStageDTO | null>(null);
	/** Active MANUAL_CODE_ENTRY stage driving the guidance / action panel. */
	readonly activeExternalStageKey = input<ProcessStageKey | null>(null);
	readonly externalCodeLabel = input<string | null>(null);
	readonly downloadPackageAriaLabel = input<string | null>(null);
	readonly showExternalStage = input(false);
	/** Show the Download button while the active stage is open. */
	readonly showDownloadPackage = input(false);
	/** Enable Download when `packageAvailable` is true. */
	readonly canDownloadPackage = input(false);
	readonly downloadInFlight = input(false);
	readonly downloadPackage = output<ProcessStageKey>();

	readonly steps = computed(() => toStageWizardSteps(this.stages()));
	/** Follow the stage that currently needs action. */
	readonly activeIndex = computed(() => activeStageIndex(this.steps()));

	private readonly wizard = viewChild(Wizard);
	private readonly renderedSteps = viewChildren(WizardStep);

	constructor() {
		effect(
			() => {
				const wizard = this.wizard();
				const steps = this.steps();
				const rendered = this.renderedSteps();
				const index = this.activeIndex();
				if (!wizard || rendered.length !== steps.length) {
					return;
				}
				untracked(() => {
					wizard.reset();
					wizard.goto(index);
					// Wizard navigation overwrites step status; re-apply domain statuses so
					// COMPLETED/SKIPPED render the built-in check indicator (not stage icons).
					queueMicrotask(() => {
						rendered.forEach((step, stepIndex) => {
							step.status.set(steps[stepIndex].wizardStatus);
						});
					});
				});
			},
			{ allowSignalWrites: true },
		);
	}

	statusTag(stepIndex: number) {
		const stage = this.stages().find(s => s.stageKey === this.steps()[stepIndex]?.stageKey);
		const status = stage?.status ?? StageProgressStatus.NOT_STARTED;
		return {
			label: this.steps()[stepIndex]?.statusLabel ?? '',
			severity: STAGE_PROGRESS_SEVERITY[status] ?? STAGE_PROGRESS_SEVERITY[StageProgressStatus.NOT_STARTED],
		};
	}

	formatEntryDate(value: string | null | undefined): string {
		const formatted = formatStageDate(value);
		return formatted === 'Not provided' ? '—' : formatted;
	}

	/** Prefer overview stage status; `code` covers post–Enter Code before overview refresh. */
	isExternalStageCompleted(): boolean {
		const stageKey = this.activeExternalStageKey();
		if (!stageKey) {
			return !!this.externalStage()?.code;
		}
		const overviewStatus = this.stages().find(stage => stage.stageKey === stageKey)?.status;
		return (
			overviewStatus === StageProgressStatus.COMPLETED || !!this.externalStage()?.code
		);
	}

	onEnterCode(stageKey: ProcessStageKey): void {
		if (!this.canEnterCode() || this.enterCodeInFlight()) {
			return;
		}
		this.enterCode.emit(stageKey);
	}

	onDownloadPackage(stageKey: ProcessStageKey): void {
		if (!this.canDownloadPackage() || this.downloadInFlight()) {
			return;
		}
		this.downloadPackage.emit(stageKey);
	}
}
