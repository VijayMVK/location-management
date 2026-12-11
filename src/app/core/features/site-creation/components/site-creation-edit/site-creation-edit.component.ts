import { HttpErrorResponse } from '@angular/common/http';
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	computed,
	DestroyRef,
	effect,
	HostBinding,
	inject,
	signal,
	untracked,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Loader } from '@avolta-ag/ng-library/components/loader';
import { Modal, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { Scroll } from '@avolta-ag/ng-library/components/scroll';
import {
	debounceTime,
	delay,
	filter,
	finalize,
	map,
	of,
	Subject,
	switchMap,
	tap,
} from 'rxjs';
import {
	SITE_CREATION_WIZARD_STEP_PATH,
	SiteCreationWizardStepIndex,
	toWizardStepDisplay,
	WIZARD_STEP_DEFINITION,
	WIZARD_STEP_INDEX_ROUTE_DATA_KEY,
	WIZARD_STEP_LIST,
	WizardStepStatus,
} from '.';
import { ContextSummaryItem } from './context-summary';
import { ContextSummaryComponent } from './context-summary/context-summary.component';
import { SiteCreationRequest } from './models';
import { SiteCreationDraftConfirmationComponent } from './site-creation-draft-confirmation.component';
import { SiteCreationEditService } from './site-creation-edit.service';
import { SiteCreationWizardStep } from './site-creation-stepper/models';
import { SiteCreationStepperComponent } from './site-creation-stepper/site-creation-stepper.component';

@Component({
	selector: 'app-site-creation-edit',
	standalone: true,
	imports: [
		ModalFooter,
		Button,
		Alert,
		RouterOutlet,
		ContextSummaryComponent,
		SiteCreationStepperComponent,
		Loader,
		Scroll,
	],
	templateUrl: './site-creation-edit.component.html',
	styleUrl: './site-creation-edit.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationEditComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-edit';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly destroyRef = inject(DestroyRef);
	private readonly changeDetectorRef = inject(ChangeDetectorRef);
	private readonly modal = inject(Modal);
	private readonly modalRef = inject(ModalRef);
	private readonly route = inject(ActivatedRoute);
	private readonly router = inject(Router);
	private readonly saveActions = new Subject<'draft' | 'next' | null>();
	private refreshedDraftRequest: SiteCreationRequest | null = null;
	private readonly assignedRequestCode = signal<string | null>(null);

	readonly requestCode = this.route.snapshot.paramMap.get('id');
	readonly isEditMode = this.requestCode !== null;
	readonly isChangingStep = signal(false);
	/** The routed child step remains the source of truth inside the modal. */
	readonly activeIndex = toSignal(
		this.router.events.pipe(
			filter(event => event instanceof NavigationEnd),
			map(() => this.readRoutedStepIndex()),
		),
		{ initialValue: this.readRoutedStepIndex() },
	);

	readonly isLoading = signal(true);
	readonly loadFailed = signal(false);
	readonly isInitialized = computed(() => !this.isLoading() && !this.loadFailed());
	readonly isSavingDraft = this.siteCreationEditService.isSavingDraft;
	readonly isSavingStep = this.siteCreationEditService.isSavingStep;
	readonly isSubmitting = this.siteCreationEditService.isSubmitting;
	readonly isReloadingDraft = signal(false);
	readonly draftSaveSucceeded = signal(false);
	readonly saveError = signal<string | null>(null);
	readonly wizardSteps = signal<SiteCreationWizardStep[]>([]);

	/** Drives the shared Next/Submit button's disabled state from the active step's own form validity. */
	readonly isActiveStepValid = this.siteCreationEditService.isActiveStepValid;
	readonly isFirstStep = computed(
		() => this.activeIndex() === SiteCreationWizardStepIndex.COMPANY_SELECTION,
	);
	readonly isLastStep = computed(() => this.activeIndex() === SiteCreationWizardStepIndex.SUMMARY);
	readonly nextButtonLabel = computed(() =>
		this.activeIndex() === SiteCreationWizardStepIndex.ENRICHMENT &&
		this.siteCreationEditService.canSkipEnrichment()
			? 'Skip'
			: 'Next',
	);
	readonly canSaveDraft = computed(
		() =>
			!this.isFirstStep() &&
			!this.isLastStep() &&
			this.siteCreationEditService.supportsActiveStepDraft(),
	);
	readonly isReadyForDraft = this.siteCreationEditService.canSaveActiveStepDraft;
	/** Context supplied by the currently routed wizard step. */
	readonly stepSpecificContextSummaryItems = this.siteCreationEditService.stepSpecificContextSummaryItems;

	readonly contextSummaryItems = computed<ContextSummaryItem[]>(() => [
		{
			label: 'Request Number',
			value:
				this.siteCreationEditService.siteCreationRequest()?.requestCode ??
				this.assignedRequestCode() ??
				this.requestCode ??
				'Not yet assigned',
			info: 'Request Number must remain visible in the wizard header throughout Steps 1-7, including when the request is saved as a draft and when the user reaches Summary and Submit for Approval.',
		},
		{
			label: 'Global Shop Code',
			value: this.siteCreationEditService.siteCreationRequest()?.globalShopCode ?? 'Pending generation',
			info: 'Global Shop Code is generated by LM according to the approved LM code-generation rules. It is system-generated, read-only, and must not be entered or edited by the user.',
		},
		{
			label: 'Global Shop Name',
			value:
				this.siteCreationEditService.savedLocationClassification()?.globalName || 'Not yet provided',
			info: 'Global Shop Name is the display value of the Global Name captured in Step 2. It appears immediately after Global Shop Code so the user can identify the location being created. It is read-only in the header; the user changes it by returning to the Global Name field in Step 2.',
		},
	]);

	constructor() {
		const requestCode = this.requestCode;

		this.saveActions
			.pipe(
				tap(action => this.siteCreationEditService.isSaveQueued.set(action !== null)),
				debounceTime(180),
				finalize(() => this.siteCreationEditService.isSaveQueued.set(false)),
				takeUntilDestroyed(),
			)
			.subscribe(action => {
				this.siteCreationEditService.isSaveQueued.set(false);
				if (action === 'draft') {
					this.saveActiveStepDraft();
				} else if (action === 'next') {
					this.saveAndAdvance();
				}
			});
		this.siteCreationEditService.stepNavigation
			.pipe(takeUntilDestroyed())
			.subscribe(stepIndex => this.onStepChange(stepIndex));

		effect(
			() => {
				if (this.loadFailed()) {
					return;
				}
				if (!this.siteCreationEditService.siteCreationRequest()) {
					this.isLoading.set(true);
					return;
				}

				let currentStepIndex: SiteCreationWizardStepIndex | undefined;
				const wizardSteps = WIZARD_STEP_LIST.map((stepLabel, i) => {
					const step = structuredClone(WIZARD_STEP_DEFINITION[stepLabel]);
					const stepStatus = this.siteCreationEditService
						.siteCreationRequest()
						.wizardSteps.get(stepLabel);
					if (stepStatus === WizardStepStatus.CURRENT) {
						currentStepIndex = i as SiteCreationWizardStepIndex;
					}

					return {
						...step,
						...toWizardStepDisplay(stepStatus),
						stepStatus,
					};
				});
				this.wizardSteps.set(wizardSteps);

				const isInitialLoad = untracked(this.isLoading);
				if (
					currentStepIndex === undefined ||
					this.siteCreationEditService.siteCreationRequest() === this.refreshedDraftRequest ||
					(isInitialLoad && this.route.snapshot.firstChild)
				) {
					this.isLoading.set(false);
					return;
				}
				void untracked(() =>
					this.navigateToStep(
						currentStepIndex,
						!this.route.snapshot.firstChild,
						this.isSavingStep(),
					).then(() =>
						this.isLoading.set(false),
					),
				);
			},
			{ allowSignalWrites: true },
		);

		this.siteCreationEditService
			.loadSiteCreationRequestData(requestCode)
			.pipe(takeUntilDestroyed())
			.subscribe({
				error: (error: HttpErrorResponse) => {
					this.loadFailed.set(true);
					this.setSaveError(error, 'Unable to load request. Please close and try again.');
					this.isLoading.set(false);
				},
			});
	}

	cancelEditing(): void {
		if (!this.siteCreationEditService.canClose()) {
			return;
		}
		this.modalRef.close();
	}

	saveDraft(): void {
		if (!this.isInitialized()) {
			return;
		}
		if (this.isSavingDraft() || this.isSubmitting() || this.isChangingStep() || this.isSavingStep()) {
			return;
		}
		this.saveActions.next('draft');
	}

	private saveActiveStepDraft(): void {
		if (!this.isInitialized() || this.isSavingDraft() || !this.isReadyForDraft()) {
			return;
		}
		this.isSavingDraft.set(true);
		this.draftSaveSucceeded.set(false);
		this.saveError.set(null);
		const savedIndex = this.activeIndex();
		const saveDraft = this.siteCreationEditService.saveDraftSiteCreationRequest(savedIndex);
		saveDraft
			.pipe(
				switchMap(requestCode => {
					return this.siteCreationEditService.loadSiteCreationRequestData(requestCode).pipe(
						tap(request => {
							this.refreshedDraftRequest = request;
							// Keep the current form available for retry until saving and reloading succeed.
							this.onStepDeactivated();
							this.isReloadingDraft.set(true);
							this.changeDetectorRef.detectChanges();
						}),
						delay(250),
						finalize(() => this.isReloadingDraft.set(false)),
					);
				}),
				finalize(() => this.isSavingDraft.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: () => this.confirmAfterDraftSave(),
				error: (error: HttpErrorResponse) => {
					this.setSaveError(error, 'Unable to save draft. Please try again.');
				},
			});
	}

	private confirmAfterDraftSave(): void {
		this.draftSaveSucceeded.set(true);
		const confirmation = this.modal.open<unknown, boolean>(SiteCreationDraftConfirmationComponent, {
			title: 'Draft saved successfully',
			width: 'min(480px, 94vw)',
		});
		confirmation.afterClosed
			.pipe(
				takeUntilDestroyed(this.destroyRef),
				finalize(() => confirmation.close()),
			)
			.subscribe(continueEditing => {
				this.draftSaveSucceeded.set(false);
				if (continueEditing === false) {
					this.cancelEditing();
				}
			});
	}

	onBack(): void {
		if (!this.isInitialized()) {
			return;
		}
		if (this.isSavingDraft() || this.isSubmitting() || this.isChangingStep() || this.isSavingStep()) {
			return;
		}
		void this.navigateToStep((this.activeIndex() - 1) as SiteCreationWizardStepIndex);
	}

	/** Cancels queued shell actions and releases the departing step before its successor registers. */
	onStepDeactivated(): void {
		this.draftSaveSucceeded.set(false);
		this.saveActions.next(null);
		this.siteCreationEditService.unregisterActiveStep();
	}

	onWizardNext(): void {
		if (!this.isInitialized()) {
			return;
		}
		if (this.isSavingDraft() || this.isSubmitting() || this.isChangingStep() || this.isSavingStep()) {
			return;
		}
		this.saveActions.next('next');
	}

	private saveAndAdvance(): void {
		if (
			!this.isInitialized() ||
			!this.isActiveStepValid() ||
			this.isChangingStep() ||
			this.isSavingStep()
		) {
			return;
		}

		const savedIndex = this.activeIndex();
		const isNewRequest = !this.isEditMode && savedIndex === SiteCreationWizardStepIndex.COMPANY_SELECTION;
		this.saveError.set(null);
		this.isSavingStep.set(true);
		this.siteCreationEditService
			.saveSiteCreationRequest(savedIndex)
			.pipe(
				tap(requestCode => this.assignedRequestCode.set(requestCode)),
				switchMap(requestCode =>
					isNewRequest
						? of(requestCode)
						: this.siteCreationEditService
								.loadSiteCreationRequestData(requestCode)
								.pipe(map(() => requestCode)),
				),
				finalize(() => this.isSavingStep.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: requestCode => {
					if (isNewRequest) {
						void this.navigateWithStepSavePermission(() =>
							this.router.navigate(
								[
									'/locations/site-creation/overview/edit',
									requestCode,
									SITE_CREATION_WIZARD_STEP_PATH[
										SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION
									],
								],
								{ replaceUrl: true },
							),
							true,
						);
					}
				},
				error: (error: HttpErrorResponse) =>
					this.setSaveError(error, 'Unable to save step. Please try again.'),
			});
	}

	private setSaveError(error: unknown, fallbackMessage: string): void {
		const message: unknown = error instanceof HttpErrorResponse ? error.error?.message : undefined;
		this.saveError.set(typeof message === 'string' && message.trim() ? message : fallbackMessage);
	}

	onWizardSubmit(): void {
		if (
			!this.isInitialized() ||
			this.isSubmitting() ||
			this.isSavingDraft() ||
			this.isChangingStep() ||
			this.isSavingStep() ||
			!this.isActiveStepValid()
		) {
			return;
		}
		this.isSubmitting.set(true);
		this.saveError.set(null);
		this.siteCreationEditService
			.submitForApproval()
			.pipe(
				finalize(() => this.isSubmitting.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: () => this.modalRef.close(),
				error: (error: HttpErrorResponse) =>
					this.setSaveError(error, 'Unable to submit for approval. Please try again.'),
			});
	}

	onStepChange(stepIndex: number): void {
		if (!this.isInitialized()) {
			return;
		}
		if (this.isSavingDraft() || this.isSubmitting() || this.isChangingStep() || this.isSavingStep()) {
			return;
		}
		void this.navigateToStep(stepIndex as SiteCreationWizardStepIndex);
	}

	private async navigateToStep(
		stepIndex: SiteCreationWizardStepIndex,
		replaceUrl = false,
		allowDuringStepSave = false,
	): Promise<boolean> {
		this.isChangingStep.set(true);
		try {
			return await this.navigateWithStepSavePermission(
				() =>
					this.router.navigate([SITE_CREATION_WIZARD_STEP_PATH[stepIndex]], {
						relativeTo: this.route,
						replaceUrl,
					}),
				allowDuringStepSave,
			);
		} catch (error) {
			this.setSaveError(error, 'Unable to load wizard step. Please try selecting the step again.');
			return false;
		} finally {
			this.isChangingStep.set(false);
		}
	}

	private async navigateWithStepSavePermission(
		navigate: () => Promise<boolean>,
		allowDuringStepSave = false,
	): Promise<boolean> {
		this.siteCreationEditService.allowStepDeactivationDuringSave.set(allowDuringStepSave);
		try {
			return await navigate();
		} finally {
			this.siteCreationEditService.allowStepDeactivationDuringSave.set(false);
		}
	}

	private readRoutedStepIndex(): SiteCreationWizardStepIndex {
		return (
			this.route.snapshot.firstChild?.data[WIZARD_STEP_INDEX_ROUTE_DATA_KEY] ??
			SiteCreationWizardStepIndex.COMPANY_SELECTION
		);
	}
}
