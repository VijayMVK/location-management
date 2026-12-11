import {
	ChangeDetectionStrategy,
	Component,
	effect,
	HostBinding,
	input,
	output,
	untracked,
	viewChild,
	viewChildren,
	ViewEncapsulation,
} from '@angular/core';
import { IWizardStepClickEvent, Wizard, WizardStep } from '@avolta-ag/ng-library/components/wizard';
import { WizardStepStatus } from '..';
import { SiteCreationWizardStep } from './models';

/** Presents wizard progress and owns the underlying stepper's visual state. */
@Component({
	selector: 'app-site-creation-stepper',
	standalone: true,
	imports: [Wizard, WizardStep],
	templateUrl: './site-creation-stepper.component.html',
	styleUrls: ['./site-creation-stepper.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationStepperComponent {
	@HostBinding('class') readonly hostClass = 'app-site-creation-stepper';
	/** Step presentation and saved progress supplied by the container. */
	readonly steps = input.required<readonly SiteCreationWizardStep[]>();
	/** Active step supplied by the modal wizard. */
	readonly activeIndex = input.required<number>();
	/** Requests navigation to a reachable step. */
	readonly stepChange = output<number>();

	private readonly wizard = viewChild(Wizard);
	private readonly renderedSteps = viewChildren(WizardStep);

	constructor() {
		effect(
			() => {
				const wizard = this.wizard();
				const steps = this.steps();
				const activeIndex = this.activeIndex();
				if (!wizard || this.renderedSteps().length !== steps.length) {
					return;
				}

				untracked(() => {
					wizard.reset();
					steps.forEach((step, stepIndex) => {
						if (
							step.stepStatus === WizardStepStatus.COMPLETED ||
							step.stepStatus === WizardStepStatus.SKIPPED
						) {
							wizard.goto(stepIndex);
							wizard.completeAndNext();
						}
					});
					wizard.goto(activeIndex);
				});
			},
			{ allowSignalWrites: true },
		);
	}

	/** Rejects inaccessible steps and emits navigation intent without handling routing. */
	onStepClick(event: IWizardStepClickEvent): void {
		const status = this.steps()[event.stepIndex]?.stepStatus;
		this.wizard()?.goto(this.activeIndex());
		if (
			status === WizardStepStatus.COMPLETED ||
			status === WizardStepStatus.SKIPPED ||
			status === WizardStepStatus.CURRENT
		) {
			this.stepChange.emit(event.stepIndex);
		}
	}
}
