import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	inject,
	ViewEncapsulation,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Checkbox } from '@avolta-ag/ng-library/components/checkbox';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { formRawValue, formValidity } from '../../wizard-state.utils';
import { SiteCreationSummaryComponent } from '../../../site-creation-summary';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { SummarySubmitApprovalStepResult } from '../../models';
import { SiteCreationWizardStepIndex } from '../../constants';

/**
 * Step 7 — Summary and Submit for Approval.
 * Reuses the shared multi-card summary plus confirmation checkbox (BRD 8.4).
 */
@Component({
	selector: 'app-site-creation-wizard-summary',
	standalone: true,
	imports: [ReactiveFormsModule, SiteCreationSummaryComponent, Checkbox, Tooltip],
	templateUrl: './site-creation-wizard-summary.component.html',
	styleUrls: ['../../wizard-form-common.scss', './site-creation-wizard-summary.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardSummaryComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-wizard-step site-creation-wizard-summary';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;

	/** Saved wizard request used to populate the shared summary. */
	readonly siteCreationRequest = computed(() => this.siteCreationEditService.siteCreationRequest());

	/** Confirmation checkbox the user must tick before submission (BRD 8.4). */
	readonly confirmationForm = this.formBuilder.group({
		confirmation: this.formBuilder.control(false, Validators.requiredTrue),
	});
	readonly confirmationTooltip =
		'Confirm Steps 1-5 are complete and accurate before submitting the site creation request for approval.';

	/** Returns to a section in the current modal rather than navigating to a page. */
	editStep(stepIndex: SiteCreationWizardStepIndex): void {
		this.siteCreationEditService.stepNavigation.next(stepIndex);
	}

	constructor() {
		const isConfirmed = formValidity(this.confirmationForm);
		const formValue = formRawValue(this.confirmationForm);
		const isValid = computed(
			() => this.siteCreationEditService.areMandatoryStepsSaved() && isConfirmed(),
		);
		const result = computed<SummarySubmitApprovalStepResult | null>(() =>
			formValue().confirmation ? { confirmation: true } : null,
		);
		this.siteCreationEditService.registerActiveStep({ isValid, result });
	}
}
