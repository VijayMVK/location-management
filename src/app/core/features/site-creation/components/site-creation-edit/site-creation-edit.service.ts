import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, Subject, tap, throwError } from 'rxjs';
import {
	SITE_CREATION_WIZARD_STEP_PATH,
	SiteCreationWizardStepIndex,
	WIZARD_STEP_LIST,
	WizardStepStatus,
} from '.';
import { SiteCreationService } from '../../services';
import { ContextSummaryItem } from './context-summary';
import { SiteCreationRequest, WizardStepState } from './models';

/** Holds the wizard's saved request, active step, and persistence state for one editor modal. */
@Injectable()
export class SiteCreationEditService {
	private readonly siteCreationService = inject(SiteCreationService);
	private persistedRequestCode: string | null = null;

	readonly siteCreationRequest = signal<SiteCreationRequest | null>(null);
	readonly isSavingDraft = signal(false);
	readonly isSavingStep = signal(false);
	readonly isSubmitting = signal(false);
	readonly isSaveQueued = signal(false);
	readonly allowStepDeactivationDuringSave = signal(false);
	/** Keeps the editor open until queued and in-flight persistence has settled. */
	readonly canClose = computed(
		() => !this.isSaveQueued() && !this.isSavingDraft() && !this.isSavingStep() && !this.isSubmitting(),
	);
	/** Prevents browser history from replacing a step while persistence can still discard its edits. */
	readonly canDeactivateStep = computed(
		() =>
			!this.isSaveQueued() &&
			!this.isSavingDraft() &&
			!this.isSubmitting() &&
			(!this.isSavingStep() || this.allowStepDeactivationDuringSave()),
	);
	/** Requests a local wizard step change, including edits from the summary. */
	readonly stepNavigation = new Subject<SiteCreationWizardStepIndex>();

	/** Each step reads what it needs from earlier steps off the saved request, not from their forms. */
	readonly savedCompanySelection = computed(() => this.siteCreationRequest()?.companySelection ?? null);
	readonly savedLocationClassification = computed(
		() => this.siteCreationRequest()?.locationClassification ?? null,
	);
	readonly savedLocationIdentity = computed(() => this.siteCreationRequest()?.locationIdentity ?? null);
	readonly savedPhysicalLocation = computed(() => this.siteCreationRequest()?.physicalLocation ?? null);
	readonly savedOperationalScheduleDetails = computed(
		() => this.siteCreationRequest()?.operationalScheduleDetails ?? null,
	);
	readonly savedEnrichment = computed(() => this.siteCreationRequest()?.enrichment ?? null);
	readonly savedSummarySubmitApproval = computed(
		() => this.siteCreationRequest()?.summarySubmitApproval ?? null,
	);

	/** ERP backend confirmed in Step 3; drives which fields apply in Steps 4 and 5. */
	readonly isSapApplicable = computed(() => this.savedLocationIdentity()?.erpsDestination === 'SAP');
	readonly isGammaApplicable = computed(() => this.savedLocationIdentity()?.erpsDestination === 'GAMMA');
	readonly isCfinApplicable = computed(() => this.savedLocationIdentity()?.erpsDestination === 'CFIN');

	/** Steps 1-5 must be saved and completed before the request can be submitted (BRD 8.4). */
	readonly areMandatoryStepsSaved = computed(() => {
		const request = this.siteCreationRequest();
		return Boolean(
			request?.companySelection &&
				request.locationClassification &&
				request.locationIdentity &&
				request.physicalLocation &&
				request.operationalScheduleDetails &&
				WIZARD_STEP_LIST.slice(0, SiteCreationWizardStepIndex.ENRICHMENT).every(
					step => request.wizardSteps.get(step) === WizardStepStatus.COMPLETED,
				),
		);
	});

	private readonly activeStep = signal<WizardStepState | null>(null);

	/** Reactive context from the active step; empty for steps without a summary. */
	readonly stepSpecificContextSummaryItems = computed<ContextSummaryItem[]>(
		() => this.activeStep()?.contextSummaryItems?.() ?? [],
	);

	readonly isActiveStepValid = computed(() => this.activeStep()?.isValid() ?? false);
	readonly isActiveStepUntouched = computed(() => this.activeStep()?.isUntouched?.() ?? false);
	readonly canSkipEnrichment = computed(() => {
		const enrichment = this.savedEnrichment();
		const savedFields = enrichment ? Object.keys(enrichment) : [];
		return (
			this.isActiveStepUntouched() &&
			(!enrichment || (savedFields.length === 1 && savedFields[0] === 'operationsGrouping'))
		);
	});
	readonly activeStepResult = computed(() => this.activeStep()?.result() ?? null);
	readonly supportsActiveStepDraft = computed(
		() => typeof this.activeStep()?.getDraftResult === 'function',
	);
	readonly canSaveActiveStepDraft = computed(
		() => this.supportsActiveStepDraft() && (this.activeStep()?.isReadyForDraft?.() ?? true),
	);

	/** Called by each step while it is rendered, so the shell can drive Next/Submit from the step's own form. */
	registerActiveStep(step: WizardStepState): void {
		this.activeStep.set(step);
	}

	/** Clears the departing step so its state cannot be used by its successor. */
	unregisterActiveStep(): void {
		this.activeStep.set(null);
	}

	/** Clears modal-specific state when its route host is destroyed. */
	reset(): void {
		this.persistedRequestCode = null;
		this.siteCreationRequest.set(null);
		this.activeStep.set(null);
		this.isSavingDraft.set(false);
		this.isSavingStep.set(false);
		this.isSubmitting.set(false);
		this.isSaveQueued.set(false);
		this.allowStepDeactivationDuringSave.set(false);
	}

	loadSiteCreationRequestData(requestCode: string): Observable<SiteCreationRequest> {
		return this.siteCreationService
			.getSiteCreationRequest(requestCode)
			.pipe(tap(data => this.siteCreationRequest.set(data)));
	}

	saveDraftSiteCreationRequest(activeIndex: SiteCreationWizardStepIndex): Observable<string> {
		const requestCode = this.siteCreationRequest()?.requestCode ?? this.persistedRequestCode;
		const stepPath = SITE_CREATION_WIZARD_STEP_PATH[activeIndex];
		const getDraftResult = this.activeStep()?.getDraftResult;
		if (!getDraftResult) {
			return throwError(
				() => new Error(`The active wizard step cannot be saved as a draft: ${stepPath}`),
			);
		}
		if (!requestCode) {
			return throwError(
				() => new Error('Cannot save a draft before the site-creation request exists.'),
			);
		}
		if (!this.canSaveActiveStepDraft()) {
			return throwError(
				() => new Error('Cannot save a draft while the active step lookup data is not ready.'),
			);
		}
		const draftResult = getDraftResult();
		return this.siteCreationService.saveSiteCreationRequest(stepPath, requestCode, draftResult, true);
	}

	/** Retains a newly assigned code even if the subsequent full-request reload fails. */
	saveSiteCreationRequest(activeIndex: SiteCreationWizardStepIndex): Observable<string> {
		const isSkipped = this.isEnrichmentSkip(activeIndex);
		const requestCode = this.siteCreationRequest()?.requestCode ?? this.persistedRequestCode;
		const stepPath = SITE_CREATION_WIZARD_STEP_PATH[activeIndex];
		const stepResult = isSkipped ? {} : this.activeStepResult();
		return this.siteCreationService
			.saveSiteCreationRequest(stepPath, requestCode, stepResult)
			.pipe(tap(code => (this.persistedRequestCode = code)));
	}

	/** Enrichment is optional: an untouched step with no other saved fields counts as skipped. */
	private isEnrichmentSkip(activeIndex: SiteCreationWizardStepIndex): boolean {
		return activeIndex === SiteCreationWizardStepIndex.ENRICHMENT && this.canSkipEnrichment();
	}

	/** Submits the valid confirmation for the saved request. */
	submitForApproval(): Observable<SiteCreationRequest> {
		const requestCode = this.siteCreationRequest()?.requestCode;
		const result = this.activeStepResult();
		if (!requestCode) {
			return throwError(() => new Error('Cannot submit a request without a request code.'));
		}
		if (
			!this.areMandatoryStepsSaved() ||
			!this.isActiveStepValid() ||
			typeof result !== 'object' ||
			result === null ||
			!('confirmation' in result) ||
			result.confirmation !== true
		) {
			return throwError(() => new Error('Cannot submit an incomplete or unconfirmed request.'));
		}
		return this.siteCreationService.submitForApproval(requestCode, { confirmation: result.confirmation });
	}
}
