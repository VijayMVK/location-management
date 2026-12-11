import { HttpErrorResponse } from '@angular/common/http';
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	inject,
	input,
	output,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Modal } from '@avolta-ag/ng-library/components/modal';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { AccountService } from 'app/core/services/account.service';
import { AlertService } from 'app/core/services/alert.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import * as fileSaver from 'file-saver';
import {
	catchError,
	distinctUntilChanged,
	filter,
	finalize,
	of,
	switchMap,
	take,
	tap,
} from 'rxjs';
import { filenameFromContentDisposition, SiteCreationService } from '../../services';
import {
	ExternalStageDTO,
	isManualCodeEntryStage,
	isManualCodeStageStatusOpen,
	manualCodeEntryConfig,
	ProcessStageDTO,
	ProcessStageKey,
	resolveActiveManualCodeStage,
	resolveOverviewStages,
	SiteCreationOverviewDTO,
	SiteCreationRowDTO,
	stageDisplayLabel,
} from '../site-creation-overview/models';
import {
	SiteCreationSummaryComponent,
	SUMMARY_APPROVAL_FIELD_LABELS,
	toProcessStageSummarySections,
} from '../site-creation-summary';
import {
	OverallStatus,
	PENDING_APPROVAL_ACTIONS,
	RequestAction,
	StageProgressStatus,
} from '../site-creation-overview/site-creation-grid/constants';
import {
	SiteCreationDecisionDialogComponent,
	SiteCreationDecisionDialogData,
	SiteCreationDecisionDialogResult,
	SiteCreationDecisionMode,
} from '../site-creation-overview/site-creation-grid/site-creation-decision-dialog/site-creation-decision-dialog.component';
import {
	SiteCreationEnterCodeDialogComponent,
	SiteCreationEnterCodeDialogData,
	SiteCreationEnterCodeDialogResult,
} from '../site-creation-enter-code-dialog/site-creation-enter-code-dialog.component';
import {
	SiteCreationReviewApproveFormComponent,
	SiteCreationReviewApproveFormValue,
} from './site-creation-review-approve-form/site-creation-review-approve-form.component';
import { SiteCreationStageWizardComponent } from './site-creation-stage-wizard/site-creation-stage-wizard.component';
import { SiteCreationTimelineResponseDTO } from './site-creation-timeline/models';
import { SiteCreationTimelineComponent } from './site-creation-timeline/site-creation-timeline.component';

/**
 * Drill-in host for an expanded Request List row.
 * Hosts the read-only Action Timeline beside the stage wizard (with the
 * Profit / Cost Centre external-stage actions: Enter Code, Download Package).
 */
@Component({
	selector: 'app-site-creation-details',
	standalone: true,
	imports: [
		Button,
		JhiAlertComponent,
		SiteCreationStageWizardComponent,
		SiteCreationSummaryComponent,
		SiteCreationTimelineComponent,
		SiteCreationReviewApproveFormComponent,
	],
	templateUrl: './site-creation-details.component.html',
	styleUrl: './site-creation-details.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationDetailsComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-details';

	readonly requestCode = input.required<string>();
	readonly availableActions = input<readonly RequestAction[]>([]);
	readonly overallStatus = input<OverallStatus | null>(null);
	/** From the parent grid row when overview is unavailable. */
	readonly locationName = input<string | null>(null);
	/** Dashboard process stages — fallback for the wizard until overview loads (or when it fails). */
	readonly processStages = input<readonly ProcessStageDTO[]>([]);

	/** Emitted after Enter Code / Approve / Reject / Return so the grid can replace the parent row. */
	readonly rowRefreshed = output<SiteCreationRowDTO>();
	/** Emitted when overview stages are loaded so the grid can refresh step tooltips. */
	readonly overviewLoaded = output<SiteCreationOverviewDTO>();
	/** Emitted after a decision so the parent can re-fetch the current page when needed. */
	readonly decisionCompleted = output<void>();

	private readonly siteCreationService = inject(SiteCreationService);
	private readonly accountService = inject(AccountService);
	private readonly alertService = inject(AlertService);
	private readonly modal = inject(Modal);

	readonly overview = signal<SiteCreationOverviewDTO | null>(null);
	readonly overviewLoading = signal(true);
	readonly overviewError = signal(false);
	readonly timeline = signal<SiteCreationTimelineResponseDTO | null>(null);
	readonly timelineLoading = signal(true);
	readonly timelineError = signal(false);
	readonly enterCodeInFlight = signal(false);
	/** Inline Enter Code failure (shown near the stage actions, not the page-top toast). */
	readonly enterCodeError = signal<string | null>(null);
	readonly downloadInFlight = signal(false);
	readonly decisionInFlight = signal(false);
	readonly reviewApproveOpen = signal(false);

	/** GET …/stages/{activeManualCodeStage} — null until loaded or after 403/404 hide. */
	readonly externalStage = signal<ExternalStageDTO | null>(null);
	readonly externalStageHidden = signal(false);

	/**
	 * Overview `stages[]` merged with `row.processStages` (fills DONE / gaps).
	 * Before overview loads (or if it fails) falls back to the dashboard `processStages` input
	 * (with manual PC/CC → SAP advance for WAITING_FOR_INPUT / APPROVED_IN_PROGRESS).
	 */
	readonly stages = computed(() => {
		const overview = this.overview();
		const processStages = overview?.row.processStages ?? this.processStages();
		if (!overview && !processStages?.length) {
			return [];
		}
		return resolveOverviewStages(overview?.stages ?? [], processStages ?? []);
	});

	/** Active Profit/CC, SAP, or Gamma stage for guidance / Enter Code / package download. */
	readonly activeManualCodeStage = computed(() =>
		resolveActiveManualCodeStage(
			this.stages().map(stage => ({ stage: stage.stageKey, status: stage.status })),
		),
	);

	readonly activeManualCodeConfig = computed(() => {
		const stageKey = this.activeManualCodeStage();
		return stageKey ? manualCodeEntryConfig(stageKey) : null;
	});

	/** Same `SiteCreationRequest` model Step 7 summary uses, from overview `row.lmProcess`. */
	readonly summaryRequest = computed(() => this.overview()?.row.lmProcess ?? null);
	readonly identificationName = computed(
		() => this.overview()?.row.globalName || this.locationName() || this.requestCode(),
	);

	/**
	 * Return / reject reason for the LM Process wizard panel (same placement as guidance text).
	 * Uses `rejectionReason` when rejected, otherwise `returnReason`, with a bold title.
	 */
	readonly statusReason = computed((): { title: string; text: string } | null => {
		const row = this.overview()?.row;
		if (!row) {
			return null;
		}
		const status = this.overallStatus() ?? row.overallStatus;
		if (status === OverallStatus.REJECTED) {
			const text = row.rejectionReason?.trim();
			return text ? { title: 'Rejection Reason:', text } : null;
		}
		if (status === OverallStatus.RETURNED_FOR_MODIFICATION) {
			const text = row.returnReason?.trim();
			return text ? { title: 'Return Reason:', text } : null;
		}
		return null;
	});

	/**
	 * Process-stage summary cards above Company Selection:
	 * Gamma → SAP → Profit/CC (CFIN) → Approval details (WSRLs), each with Completed.
	 * Code / entry date come from overview `stages[]` (`codeOrReference`, `completedAt`);
	 * only the active open stage is loaded via GET …/stages/{key}.
	 */
	readonly summaryLeadingSections = computed(() => {
		const enrichment = this.summaryRequest()?.enrichment;
		const externalByStage: Parameters<typeof toProcessStageSummarySections>[0]['externalByStage'] =
			{};
		for (const stage of this.stages()) {
			if (
				!isManualCodeEntryStage(stage.stageKey) ||
				stage.status !== StageProgressStatus.COMPLETED
			) {
				continue;
			}
			externalByStage[stage.stageKey] = {
				code: stage.codeOrReference,
				entryDate: stage.completedAt,
				completedAt: stage.completedAt,
			};
		}
		const active = this.activeManualCodeStage();
		const activePayload = this.externalStage();
		if (active && isManualCodeEntryStage(active) && activePayload) {
			externalByStage[active] = activePayload;
		}
		return toProcessStageSummarySections({
			stages: this.stages(),
			externalByStage,
			operationsGrouping: enrichment?.operationsGrouping,
			wsrl1: enrichment?.wsrl1,
			wsrl2: enrichment?.wsrl2,
			wsrl3: enrichment?.wsrl3,
		});
	});

	readonly summaryOmitEnrichmentLabels = computed(() =>
		this.summaryLeadingSections().some(section => section.id === 'process-approval-details')
			? SUMMARY_APPROVAL_FIELD_LABELS
			: [],
	);

	readonly isSupervisorOrAdmin = this.accountService.hasAnyAuthority([
		USER_ROLE_TYPES.LOCATION_SUPERVISOR,
		USER_ROLE_TYPES.ROLE_ADMIN,
	]);

	readonly effectiveActions = computed((): readonly RequestAction[] => {
		// Prefer live overview status over the dashboard row — another approver may have
		// admitted the request while this client's grid still has stale APPROVE/REJECT/RETURN.
		const status = this.overview()?.row.overallStatus ?? this.overallStatus();
		// Temporary until BE sends ENTER_CODE / DOWNLOAD_PACKAGE on the dashboard row.
		// Match stagesFromDashboardProcessStages (PC/CC / SAP advance for both statuses).
		if (
			status === OverallStatus.WAITING_FOR_INPUT ||
			status === OverallStatus.APPROVED_IN_PROGRESS
		) {
			return [RequestAction.ENTER_CODE, RequestAction.DOWNLOAD_PACKAGE];
		}
		const actions = this.availableActions();
		if (actions?.length) {
			return actions;
		}
		if (status === OverallStatus.PENDING_APPROVAL) {
			return PENDING_APPROVAL_ACTIONS;
		}
		return [];
	});

	/** Completed when overview stage is COMPLETED, or enter-code response already has a code. */
	readonly isExternalStageCompleted = computed(() => {
		const stageKey = this.activeManualCodeStage();
		if (!stageKey) {
			return false;
		}
		const overviewStatus = this.stages().find(stage => stage.stageKey === stageKey)?.status;
		return (
			overviewStatus === StageProgressStatus.COMPLETED || !!this.externalStage()?.code
		);
	});

	/** Active MANUAL_CODE_ENTRY stage needs (or finished) external input. */
	readonly isManualCodeStageOpen = computed(() => {
		const stageKey = this.activeManualCodeStage();
		if (!stageKey) {
			return false;
		}
		const status = this.stages().find(stage => stage.stageKey === stageKey)?.status;
		return isManualCodeStageStatusOpen(status);
	});

	/**
	 * Enter Code while the active MANUAL_CODE_ENTRY stage is open (PENDING / WAITING_*).
	 * Dashboard ENTER_CODE remains a fallback when overview status is thin.
	 */
	readonly canEnterCode = computed(() => {
		const stageKey = this.activeManualCodeStage();
		if (
			!stageKey ||
			this.externalStageHidden() ||
			!this.isManualCodeStageOpen() ||
			this.isExternalStageCompleted()
		) {
			return false;
		}
		const status = this.stages().find(stage => stage.stageKey === stageKey)?.status;
		if (
			status === StageProgressStatus.PENDING ||
			status === StageProgressStatus.WAITING_EXTERNAL ||
			status === StageProgressStatus.WAITING_FOR_INPUT
		) {
			return true;
		}
		return this.effectiveActions().includes(RequestAction.ENTER_CODE);
	});

	/** Show Download while the active stage is open (flag only enables/disables the button). */
	readonly showDownloadPackage = computed(
		() =>
			!this.externalStageHidden() &&
			this.isManualCodeStageOpen() &&
			!this.isExternalStageCompleted(),
	);

	/** `packageAvailable` hint — enable Download when a stored package already exists. */
	readonly canDownloadPackage = computed(
		() => this.showDownloadPackage() && !!this.externalStage()?.packageAvailable,
	);

	/** Guidance + Enter Code / Download for the active MANUAL_CODE_ENTRY stage. */
	readonly showExternalStage = computed(() => {
		if (this.externalStageHidden() || !this.isManualCodeStageOpen()) {
			return false;
		}
		return (
			this.canEnterCode() ||
			this.showDownloadPackage() ||
			this.isExternalStageCompleted() ||
			!!this.externalStage()
		);
	});

	/** Decision actions only while LM Process is still pending approval. */
	readonly isPendingApproval = computed(() => {
		const status = this.overview()?.row.overallStatus ?? this.overallStatus();
		return status === OverallStatus.PENDING_APPROVAL;
	});

	readonly canReviewAndApprove = computed(
		() =>
			this.isSupervisorOrAdmin &&
			this.isPendingApproval() &&
			this.effectiveActions().includes(RequestAction.APPROVE),
	);
	readonly canReject = computed(
		() =>
			this.isSupervisorOrAdmin &&
			this.isPendingApproval() &&
			this.effectiveActions().includes(RequestAction.REJECT),
	);
	readonly canReturn = computed(
		() =>
			this.isSupervisorOrAdmin &&
			this.isPendingApproval() &&
			this.effectiveActions().includes(RequestAction.RETURN),
	);
	readonly hasDecisionActions = computed(
		() => this.canReviewAndApprove() || this.canReject() || this.canReturn(),
	);
	readonly showDecisionActions = computed(
		() => this.hasDecisionActions() && !this.reviewApproveOpen(),
	);

	readonly reviewApproveInitialValues = computed((): Partial<SiteCreationReviewApproveFormValue> => {
		const enrichment = this.overview()?.row.lmProcess?.enrichment;
		return {
			operationsGrouping: enrichment?.operationsGrouping?.trim() ?? '',
			wsrl1: enrichment?.wsrl1?.trim() ?? '',
			wsrl2: enrichment?.wsrl2?.trim() ?? '',
			wsrl3: enrichment?.wsrl3?.trim() ?? '',
		};
	});

	constructor() {
		const requestCode$ = toObservable(this.requestCode);

		requestCode$
			.pipe(
				tap(() => {
					this.overviewLoading.set(true);
					this.overviewError.set(false);
					this.overview.set(null);
					this.externalStage.set(null);
					this.externalStageHidden.set(false);
					this.reviewApproveOpen.set(false);
					this.decisionInFlight.set(false);
					this.downloadInFlight.set(false);
					this.enterCodeInFlight.set(false);
					this.clearEnterCodeError();
				}),
				switchMap(requestCode =>
					this.siteCreationService.getRequestOverview(requestCode).pipe(
						catchError(() => {
							this.overviewError.set(true);
							return of(null);
						}),
					),
				),
				takeUntilDestroyed(),
			)
			.subscribe(overview => {
				this.overviewLoading.set(false);
				if (overview) {
					this.overview.set(overview);
					this.overviewLoaded.emit(overview);
				}
			});

		requestCode$
			.pipe(
				tap(() => {
					this.timelineLoading.set(true);
					this.timelineError.set(false);
					this.timeline.set(null);
				}),
				switchMap(requestCode =>
					this.siteCreationService.getRequestTimeline(requestCode).pipe(
						catchError(() => {
							this.timelineError.set(true);
							return of([]);
						}),
					),
				),
				takeUntilDestroyed(),
			)
			.subscribe(timeline => {
				this.timelineLoading.set(false);
				this.timeline.set(timeline);
			});

		toObservable(
			computed(() => ({
				requestCode: this.requestCode(),
				stageKey: this.activeManualCodeStage(),
			})),
		)
			.pipe(
				distinctUntilChanged(
					(prev, next) =>
						prev.requestCode === next.requestCode && prev.stageKey === next.stageKey,
				),
				filter(
					(ctx): ctx is { requestCode: string; stageKey: ProcessStageKey } => !!ctx.stageKey,
				),
				tap(() => {
					this.externalStage.set(null);
					this.externalStageHidden.set(false);
					this.enterCodeInFlight.set(false);
					this.clearEnterCodeError();
				}),
				switchMap(({ requestCode, stageKey }) =>
					this.siteCreationService.getExternalStage(requestCode, stageKey).pipe(
						catchError((error: unknown) => {
							const status = error instanceof HttpErrorResponse ? error.status : undefined;
							if (status === 403 || status === 404) {
								this.externalStageHidden.set(true);
								this.externalStage.set(null);
							}
							return of(null);
						}),
					),
				),
				takeUntilDestroyed(),
			)
			.subscribe(stage => {
				if (stage) {
					this.externalStageHidden.set(false);
					this.externalStage.set(stage);
				}
			});
	}

	clearEnterCodeError(): void {
		this.enterCodeError.set(null);
	}

	onReviewAndApprove(): void {
		if (!this.canReviewAndApprove() || this.decisionInFlight()) {
			return;
		}
		this.reviewApproveOpen.set(true);
	}

	onReviewApproveCancel(): void {
		this.reviewApproveOpen.set(false);
	}

	onReviewApproveSubmit(formValue: SiteCreationReviewApproveFormValue): void {
		if (!this.canReviewAndApprove() || this.decisionInFlight()) {
			return;
		}
		this.decisionInFlight.set(true);
		this.siteCreationService
			.submitApproval(this.requestCode(), {
				decision: 'APPROVED',
				operationsGrouping: formValue.operationsGrouping,
				wsrl1: formValue.wsrl1,
				wsrl2: formValue.wsrl2,
				wsrl3: formValue.wsrl3,
			})
			.subscribe({
				next: refreshed => {
					this.onDecisionSuccess(refreshed, 'Request approved.');
					this.reviewApproveOpen.set(false);
				},
				error: () =>
					this.onDecisionError('Approve failed. The request may have changed state.'),
			});
	}

	onReject(): void {
		if (!this.canReject() || this.decisionInFlight()) {
			return;
		}
		this.openDecisionDialog('REJECT')
			.pipe(
				filter((result): result is SiteCreationDecisionDialogResult => !!result),
				tap(() => this.decisionInFlight.set(true)),
				switchMap(result =>
					this.siteCreationService.submitApproval(this.requestCode(), {
						decision: 'REJECTED',
						reason: result.reason || undefined,
					}),
				),
			)
			.subscribe({
				next: refreshed => this.onDecisionSuccess(refreshed, 'Request rejected.'),
				error: () =>
					this.onDecisionError('Reject failed. The request may have changed state.'),
			});
	}

	onReturn(): void {
		if (!this.canReturn() || this.decisionInFlight()) {
			return;
		}
		this.openDecisionDialog('RETURN')
			.pipe(
				filter((result): result is SiteCreationDecisionDialogResult => !!result),
				tap(() => this.decisionInFlight.set(true)),
				switchMap(result =>
					this.siteCreationService.returnForModification(this.requestCode(), {
						reason: result.reason,
					}),
				),
			)
			.subscribe({
				next: refreshed =>
					this.onDecisionSuccess(refreshed, 'Request returned for modification.'),
				error: () =>
					this.onDecisionError('Return failed. The request may have changed state.'),
			});
	}

	/**
	 * Shared Enter Code flow for MANUAL_CODE_ENTRY stages (Profit / Cost Centre, SAP, Gamma).
	 * Entry date is auto-set in the dialog UI; BE records completed_at / entryDate on POST.
	 */
	onEnterCode(stageKey: ProcessStageKey): void {
		if (this.enterCodeInFlight() || !this.canEnterCode()) {
			return;
		}
		if (stageKey !== this.activeManualCodeStage()) {
			return;
		}
		const config = manualCodeEntryConfig(stageKey);
		if (!config) {
			return;
		}
		const stageDetail = this.stages().find(stage => stage.stageKey === stageKey);
		const stageLabel = stageDisplayLabel(stageKey, stageDetail?.label);
		const { codeLabel, codePlaceholder } = config;
		const data: SiteCreationEnterCodeDialogData = {
			requestCode: this.requestCode(),
			stageLabel,
			codeLabel,
			codePlaceholder,
		};
		this.clearEnterCodeError();
		this.modal
			.open<SiteCreationEnterCodeDialogData, SiteCreationEnterCodeDialogResult | null>(
				SiteCreationEnterCodeDialogComponent,
				{ title: `Enter ${codeLabel}`, data, width: '480px' },
			)
			.afterClosed.pipe(
				take(1),
				filter((result): result is SiteCreationEnterCodeDialogResult => !!result?.code?.trim()),
				tap(() => this.enterCodeInFlight.set(true)),
				switchMap(result =>
					this.siteCreationService
						.enterStageCode(this.requestCode(), stageKey, { code: result.code })
						.pipe(
							catchError((error: unknown) => {
								this.enterCodeInFlight.set(false);
								this.enterCodeError.set(enterStageCodeErrorMessage(error));
								return of(null);
							}),
						),
				),
				filter((stage): stage is ExternalStageDTO => !!stage),
				tap(stage => this.externalStage.set(stage)),
				switchMap(() =>
					this.siteCreationService.getRequestOverview(this.requestCode()).pipe(
						catchError(() => of(null)),
					),
				),
			)
			.subscribe(overview => {
				this.enterCodeInFlight.set(false);
				this.clearEnterCodeError();
				this.alertService.success(`${codeLabel} entered.`);
				if (overview) {
					this.overview.set(overview);
					this.overviewLoaded.emit(overview);
					this.rowRefreshed.emit(overview.row);
				}
				this.reloadTimeline();
				this.decisionCompleted.emit();
			});
	}

	onDownloadPackage(stageKey: ProcessStageKey): void {
		if (this.downloadInFlight() || !this.canDownloadPackage()) {
			return;
		}
		if (stageKey !== this.activeManualCodeStage()) {
			return;
		}
		const config = manualCodeEntryConfig(stageKey);
		this.downloadInFlight.set(true);
		this.siteCreationService.downloadStagePackage(this.requestCode(), stageKey).subscribe({
			next: response => {
				this.downloadInFlight.set(false);
				const body = response.body;
				if (!body) {
					this.alertService.error('Package download failed. Empty file.');
					return;
				}
				const header = response.headers.get('Content-Disposition');
				const filename =
					filenameFromContentDisposition(header) ??
					config?.packageFilename(this.requestCode()) ??
					`${stageKey}_${this.requestCode()}.xlsx`;
				const excelBlob = new Blob([body], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				fileSaver.saveAs(excelBlob, filename);
			},
			error: (error: unknown) => {
				void this.onDownloadPackageError(error);
			},
		});
	}

	private async onDownloadPackageError(error: unknown): Promise<void> {
		this.downloadInFlight.set(false);
		const errorKey = await siteCreationErrorKey(error);
		if (errorKey === 'SITE_CREATION_STEP_NOT_AVAILABLE') {
			this.alertService.error('Package download is not available for this stage.');
			return;
		}
		const status = error instanceof HttpErrorResponse ? error.status : undefined;
		if (status === 409) {
			this.alertService.error('Package download is no longer available.');
			return;
		}
		if (status === 403 || status === 404) {
			this.externalStageHidden.set(true);
			this.externalStage.set(null);
			return;
		}
		this.alertService.error('Package download failed. Please try again.');
	}

	private openDecisionDialog(mode: SiteCreationDecisionMode) {
		const data: SiteCreationDecisionDialogData = {
			mode,
			requestCode: this.requestCode(),
		};
		const title = mode === 'RETURN' ? 'Return for modification' : 'Reject request';
		return this.modal
			.open<SiteCreationDecisionDialogData, SiteCreationDecisionDialogResult | null>(
				SiteCreationDecisionDialogComponent,
				{ title, data, width: '600px' },
			)
			.afterClosed;
	}

	private onDecisionSuccess(refreshed: SiteCreationRowDTO, message: string): void {
		this.alertService.success(message);
		this.rowRefreshed.emit(refreshed);
		this.siteCreationService
			.getRequestOverview(this.requestCode())
			.pipe(finalize(() => this.decisionInFlight.set(false)))
			.subscribe({
				next: overview => {
					this.overview.set(overview);
					this.overviewLoaded.emit(overview);
				},
				error: () => {
					const current = this.overview();
					this.overview.set({
						row: refreshed,
						stages: current?.stages ?? [],
					});
				},
			});
		this.reloadTimeline();
	}

	/** Refresh timeline after mutations that append events (approve / reject / return / mark complete / enter code). */
	private reloadTimeline(): void {
		const requestCode = this.requestCode();
		this.timelineLoading.set(true);
		this.timelineError.set(false);
		this.siteCreationService.getRequestTimeline(requestCode).subscribe({
			next: timeline => {
				if (this.requestCode() !== requestCode) {
					return;
				}
				this.timelineLoading.set(false);
				this.timeline.set(timeline);
			},
			error: () => {
				if (this.requestCode() !== requestCode) {
					return;
				}
				this.timelineLoading.set(false);
				this.timelineError.set(true);
				this.timeline.set([]);
			},
		});
	}

	private onDecisionError(message: string): void {
		this.decisionInFlight.set(false);
		this.alertService.error(message);
		this.decisionCompleted.emit();
	}
}

function enterStageCodeErrorMessage(error: unknown): string {
	const status = error instanceof HttpErrorResponse ? error.status : undefined;
	const backendMessage = enterStageCodeBackendMessage(error);
	switch (status) {
		case 400:
			// Prefer BE message (e.g. duplicate CFIN / SAP / Gamma code).
			return backendMessage ?? 'Invalid or blank code.';
		case 403:
			return 'You do not have permission to enter the code.';
		case 409:
			return 'This stage no longer accepts a code.';
		default:
			return backendMessage ?? 'Enter Code failed. Please try again.';
	}
}

/** Sync read of JSON error bodies from Enter Code POST (not blob downloads). */
function enterStageCodeBackendMessage(error: unknown): string | null {
	if (!(error instanceof HttpErrorResponse)) {
		return null;
	}
	const body = error.error;
	if (body && typeof body === 'object' && !(body instanceof Blob)) {
		return readErrorKey(body as Record<string, unknown>);
	}
	if (typeof body === 'string') {
		try {
			return readErrorKey(JSON.parse(body) as Record<string, unknown>);
		} catch {
			return body.trim() || null;
		}
	}
	return null;
}

/** Reads `message` / `errorKey` from JSON or blob error bodies (blob downloads). */
async function siteCreationErrorKey(error: unknown): Promise<string | null> {
	if (!(error instanceof HttpErrorResponse)) {
		return null;
	}
	const body = error.error;
	if (body && typeof body === 'object' && !(body instanceof Blob)) {
		return readErrorKey(body as Record<string, unknown>);
	}
	if (body instanceof Blob) {
		try {
			const text = await body.text();
			return readErrorKey(JSON.parse(text) as Record<string, unknown>);
		} catch {
			return null;
		}
	}
	if (typeof body === 'string') {
		try {
			return readErrorKey(JSON.parse(body) as Record<string, unknown>);
		} catch {
			return body.includes('SITE_CREATION_STEP_NOT_AVAILABLE')
				? 'SITE_CREATION_STEP_NOT_AVAILABLE'
				: null;
		}
	}
	return null;
}

function readErrorKey(body: Record<string, unknown>): string | null {
	const candidates = [body['message'], body['errorKey'], body['title'], body['detail']];
	for (const value of candidates) {
		if (typeof value === 'string' && value.trim()) {
			return value.trim();
		}
	}
	return null;
}
