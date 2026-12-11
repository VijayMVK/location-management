import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Modal } from '@avolta-ag/ng-library/components/modal';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { AccountService } from 'app/core/services/account.service';
import { AlertService } from 'app/core/services/alert.service';
import * as fileSaver from 'file-saver';
import { Observable, of, Subject, throwError } from 'rxjs';
import { SiteCreationService } from '../../services';
import {
	PROCESS_STAGE_DISPLAY_LABEL,
	SiteCreationOverviewDTO,
	SiteCreationRowDTO,
	StageDetailDTO,
} from '../site-creation-overview/models';
import {
	OverallStatus,
	PENDING_APPROVAL_ACTIONS,
	RequestAction,
	StageProgressStatus,
} from '../site-creation-overview/site-creation-grid/constants';
import { SiteCreationReviewApproveFormValue } from './site-creation-review-approve-form/site-creation-review-approve-form.component';
import { SiteCreationDetailsComponent } from './site-creation-details.component';

jest.mock('file-saver', () => ({
	saveAs: jest.fn(),
}));

async function flushAsync(): Promise<void> {
	await Promise.resolve();
	await Promise.resolve();
}

function jsonBlob(payload: unknown): Blob {
	const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
	const blob = new Blob([text], { type: 'application/json' });
	if (typeof blob.text !== 'function') {
		Object.defineProperty(blob, 'text', {
			configurable: true,
			value: async () => text,
		});
	}
	return blob;
}

function makeRow(overrides: Partial<SiteCreationRowDTO> = {}): SiteCreationRowDTO {
	return {
		requestId: 1,
		requestCode: 'REQ-1',
		lmProcess: {} as SiteCreationRowDTO['lmProcess'],
		globalName: 'Global Site',
		locationType: null,
		companyName: null,
		region: null,
		requesterName: null,
		requesterEmail: null,
		overallStatus: OverallStatus.APPROVED_IN_PROGRESS,
		returnReason: null,
		rejectionReason: null,
		processStages: [],
		actionRequired: false,
		availableActions: [],
		daysOpen: null,
		daysWaiting: null,
		submittedAt: null,
		createdAt: new Date('2026-01-01'),
		lastUpdatedAt: null,
		...overrides,
	};
}

function makeStage(overrides: Partial<StageDetailDTO> = {}): StageDetailDTO {
	const stageKey = overrides.stageKey ?? 'SAP';
	return {
		stageKey,
		label: PROCESS_STAGE_DISPLAY_LABEL[stageKey],
		status: StageProgressStatus.IN_PROGRESS,
		lastActionBy: null,
		lastActionAt: null,
		whoNeedsToAct: null,
		codeOrReference: null,
		snowTicketId: null,
		startedAt: null,
		completedAt: null,
		...overrides,
	};
}

function makeOverview(
	rowOverrides: Partial<SiteCreationRowDTO> = {},
	stages: StageDetailDTO[] = [makeStage()],
): SiteCreationOverviewDTO {
	return { row: makeRow(rowOverrides), stages };
}

const FORM_VALUE: SiteCreationReviewApproveFormValue = {
	operationsGrouping: 'Ops',
	wsrl1: 'a',
	wsrl2: 'b',
	wsrl3: 'c;d;e',
};

describe('SiteCreationDetailsComponent', () => {
	let fixture: ComponentFixture<SiteCreationDetailsComponent>;
	let component: SiteCreationDetailsComponent;
	let service: {
		getRequestOverview: jest.Mock;
		getExternalStage: jest.Mock;
		enterStageCode: jest.Mock;
		downloadStagePackage: jest.Mock;
		getRequestTimeline: jest.Mock;
		submitApproval: jest.Mock;
		returnForModification: jest.Mock;
	};
	let modal: { open: jest.Mock };
	let alertService: { success: jest.Mock; error: jest.Mock; get: jest.Mock };

	async function setup(
		options: {
			supervisor?: boolean;
			overview?: Observable<SiteCreationOverviewDTO>;
			inputs?: Record<string, unknown>;
		} = {},
	): Promise<void> {
		const { supervisor = true, overview = of(makeOverview()), inputs = {} } = options;
		service = {
			getRequestOverview: jest.fn(() => overview),
			getExternalStage: jest.fn(() =>
				of({
					packageAvailable: true,
					guidanceText: 'Raise a ticket.',
				}),
			),
			enterStageCode: jest.fn(() =>
				of({ code: 'CFIN-1', packageAvailable: false }),
			),
			downloadStagePackage: jest.fn(() => of({ body: new Blob(['xlsx']), headers: { get: () => null } })),
			getRequestTimeline: jest.fn(() => of([{ detail: 'Initial event' }])),
			submitApproval: jest.fn(() => of(makeRow())),
			returnForModification: jest.fn(() => of(makeRow())),
		};
		modal = { open: jest.fn(() => ({ afterClosed: of(null) })) };
		alertService = { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) };

		await TestBed.configureTestingModule({
			imports: [SiteCreationDetailsComponent],
			providers: [
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{ provide: SiteCreationService, useValue: service },
				{ provide: AccountService, useValue: { hasAnyAuthority: () => supervisor } },
				{ provide: AlertService, useValue: alertService },
				{ provide: Modal, useValue: modal },
			],
		})
			.overrideComponent(SiteCreationDetailsComponent, {
				set: { template: '', imports: [] },
			})
			.compileComponents();

		fixture = TestBed.createComponent(SiteCreationDetailsComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('requestCode', 'REQ-1');
		for (const [key, value] of Object.entries(inputs)) {
			fixture.componentRef.setInput(key, value);
		}
		fixture.detectChanges();
	}

	/** Drill-in still pending approval (decision buttons enabled). */
	async function setupPendingApproval(
		options: {
			supervisor?: boolean;
			availableActions?: readonly RequestAction[];
			inputs?: Record<string, unknown>;
		} = {},
	): Promise<void> {
		const actions = options.availableActions ?? PENDING_APPROVAL_ACTIONS;
		await setup({
			supervisor: options.supervisor,
			overview: of(makeOverview({ overallStatus: OverallStatus.PENDING_APPROVAL })),
			inputs: {
				availableActions: actions,
				overallStatus: OverallStatus.PENDING_APPROVAL,
				...options.inputs,
			},
		});
	}

	afterEach(() => TestBed.resetTestingModule());

	describe('overview loading', () => {
		it('binds the host class', async () => {
			await setup();
			expect(component.hostClass).toBe('site-creation-details');
		});

		it('loads the overview and emits overviewLoaded', async () => {
			const overview = makeOverview();
			await setup({ overview: of(overview) });
			expect(service.getRequestOverview).toHaveBeenCalledWith('REQ-1');
			expect(component.overview()).toBe(overview);
			expect(component.overviewLoading()).toBe(false);
			expect(component.overviewError()).toBe(false);
			expect(component.summaryRequest()).toBe(overview.row.lmProcess);
		});

		it('emits overviewLoaded when overview resolves', async () => {
			const overview = makeOverview();
			const subject = new Subject<SiteCreationOverviewDTO>();
			await setup({ overview: subject });
			const loaded = jest.fn();
			component.overviewLoaded.subscribe(loaded);
			expect(component.overviewLoading()).toBe(true);
			subject.next(overview);
			expect(loaded).toHaveBeenCalledWith(overview);
			expect(component.overviewLoading()).toBe(false);
		});

		it('flags overviewError and keeps overview null on failure', async () => {
			await setup({ overview: throwError(() => new Error('x')) });
			expect(component.overviewError()).toBe(true);
			expect(component.overviewLoading()).toBe(false);
			expect(component.overview()).toBeNull();
			expect(component.summaryRequest()).toBeNull();
		});

		it('resets state and reloads when requestCode changes', async () => {
			await setup();
			component.reviewApproveOpen.set(true);
			component.decisionInFlight.set(true);
			component.enterCodeError.set('previous request error');
			component.enterCodeInFlight.set(true);
			const next = makeOverview({ requestCode: 'REQ-2' });
			service.getRequestOverview.mockReturnValue(of(next));

			fixture.componentRef.setInput('requestCode', 'REQ-2');
			fixture.detectChanges();

			expect(service.getRequestOverview).toHaveBeenLastCalledWith('REQ-2');
			expect(service.getRequestTimeline).toHaveBeenLastCalledWith('REQ-2');
			expect(component.reviewApproveOpen()).toBe(false);
			expect(component.decisionInFlight()).toBe(false);
			expect(component.enterCodeError()).toBeNull();
			expect(component.enterCodeInFlight()).toBe(false);
			expect(component.overview()).toBe(next);
		});
	});

	describe('timeline loading', () => {
		it('loads timeline on init', async () => {
			await setup();
			expect(service.getRequestTimeline).toHaveBeenCalledWith('REQ-1');
			expect(component.timelineLoading()).toBe(false);
			expect(component.timeline()?.[0]?.detail).toBe('Initial event');
		});

		it('flags timelineError and uses empty entries when load fails', async () => {
			service = {
				getRequestOverview: jest.fn(() => of(makeOverview())),
				getExternalStage: jest.fn(() => of(null)),
				enterStageCode: jest.fn(),
				downloadStagePackage: jest.fn(),
				getRequestTimeline: jest.fn(() => throwError(() => new Error('timeline'))),
				submitApproval: jest.fn(),
				returnForModification: jest.fn(),
			};
			await TestBed.configureTestingModule({
				imports: [SiteCreationDetailsComponent],
				providers: [
					provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
					{ provide: SiteCreationService, useValue: service },
					{ provide: AccountService, useValue: { hasAnyAuthority: () => true } },
					{ provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } },
					{ provide: Modal, useValue: { open: jest.fn(() => ({ afterClosed: of(null) })) } },
				],
			})
				.overrideComponent(SiteCreationDetailsComponent, { set: { template: '', imports: [] } })
				.compileComponents();
			fixture = TestBed.createComponent(SiteCreationDetailsComponent);
			component = fixture.componentInstance;
			fixture.componentRef.setInput('requestCode', 'REQ-1');
			fixture.detectChanges();

			expect(component.timelineError()).toBe(true);
			expect(component.timeline()).toEqual([]);
		});
	});

	describe('computed values', () => {
		it('exposes returnReason / rejectionReason as statusReason for the LM wizard', async () => {
			await setup({
				overview: of(
					makeOverview({
						overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
						returnReason: 'change erp',
						rejectionReason: 'should not show',
					}),
				),
				inputs: { overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION },
			});
			expect(component.statusReason()).toEqual({
				title: 'Return Reason:',
				text: 'change erp',
			});

			component.overview.set(
				makeOverview({
					overallStatus: OverallStatus.REJECTED,
					returnReason: 'ignored',
					rejectionReason: 'duplicate site',
				}),
			);
			fixture.componentRef.setInput('overallStatus', OverallStatus.REJECTED);
			expect(component.statusReason()).toEqual({
				title: 'Rejection Reason:',
				text: 'duplicate site',
			});

			fixture.componentRef.setInput('overallStatus', OverallStatus.DRAFT);
			expect(component.statusReason()).toBeNull();
		});

		it('returns no stages without overview, and resolves from processStages when overview stages are empty', async () => {
			await setup({ overview: throwError(() => new Error('x')) });
			expect(component.stages()).toEqual([]);

			component.overview.set(
				makeOverview(
					{
						processStages: [
							{
								stageKey: 'LM_PROCESS',
								label: 'LM Process',
								status: StageProgressStatus.COMPLETED,
							},
						],
					},
					[],
				),
			);
			expect(component.stages().map(stage => stage.stageKey)).toEqual([
				'LM_PROCESS',
				'PROFIT_COST_CENTRE',
				'SAP',
				'GAMMA',
				'DONE',
			]);
			expect(component.stages()[0].status).toBe(StageProgressStatus.COMPLETED);
		});

		it('merges live overview stages with processStages gaps', async () => {
			const stages = [makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED })];
			await setup({ overview: of(makeOverview({}, stages)) });
			expect(component.stages()[0].stageKey).toBe('LM_PROCESS');
			expect(component.stages()[0].status).toBe(StageProgressStatus.COMPLETED);
			expect(component.stages()).toHaveLength(5);
		});

		it('resolves identificationName from overview, location name, then request code', async () => {
			await setup({ overview: of(makeOverview({ globalName: 'Global Site' })) });
			expect(component.identificationName()).toBe('Global Site');

			component.overview.set(makeOverview({ globalName: null }));
			fixture.componentRef.setInput('locationName', 'Grid Name');
			expect(component.identificationName()).toBe('Grid Name');

			fixture.componentRef.setInput('locationName', null);
			expect(component.identificationName()).toBe('REQ-1');

			component.overview.set(null);
			expect(component.identificationName()).toBe('REQ-1');
		});

		it('uses availableActions when provided', async () => {
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.DRAFT })),
				inputs: {
					availableActions: [RequestAction.CONTINUE],
					overallStatus: OverallStatus.DRAFT,
				},
			});
			expect(component.effectiveActions()).toEqual([RequestAction.CONTINUE]);
		});

		it('derives PENDING_APPROVAL actions from overallStatus input', async () => {
			await setup({
				overview: throwError(() => new Error('x')),
				inputs: { overallStatus: OverallStatus.PENDING_APPROVAL },
			});
			expect(component.effectiveActions()).toBe(PENDING_APPROVAL_ACTIONS);
		});

		it('derives PENDING_APPROVAL actions from overview row status', async () => {
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.PENDING_APPROVAL })),
			});
			expect(component.effectiveActions()).toBe(PENDING_APPROVAL_ACTIONS);
		});

		it('returns no actions otherwise', async () => {
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.DRAFT })),
				inputs: { overallStatus: OverallStatus.DRAFT },
			});
			expect(component.effectiveActions()).toEqual([]);
			expect(component.canReviewAndApprove()).toBe(false);
			expect(component.hasDecisionActions()).toBe(false);
			expect(component.showDecisionActions()).toBe(false);
		});

		it('grants Enter Code / Download for APPROVED_IN_PROGRESS and WAITING_FOR_INPUT', async () => {
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.APPROVED_IN_PROGRESS })),
				inputs: { overallStatus: OverallStatus.APPROVED_IN_PROGRESS },
			});
			expect(component.effectiveActions()).toEqual([
				RequestAction.ENTER_CODE,
				RequestAction.DOWNLOAD_PACKAGE,
			]);

			await TestBed.resetTestingModule();
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT })),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			expect(component.effectiveActions()).toEqual([
				RequestAction.ENTER_CODE,
				RequestAction.DOWNLOAD_PACKAGE,
			]);
		});

		it('ignores stale decision availableActions once overview is past pending approval', async () => {
			await setup({
				overview: of(makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT })),
				inputs: {
					availableActions: [
						RequestAction.APPROVE,
						RequestAction.REJECT,
						RequestAction.RETURN,
					],
					overallStatus: OverallStatus.PENDING_APPROVAL,
				},
			});
			expect(component.effectiveActions()).toEqual([
				RequestAction.ENTER_CODE,
				RequestAction.DOWNLOAD_PACKAGE,
			]);
			expect(component.isPendingApproval()).toBe(false);
			expect(component.canReviewAndApprove()).toBe(false);
			expect(component.canReject()).toBe(false);
			expect(component.canReturn()).toBe(false);
			expect(component.hasDecisionActions()).toBe(false);
			expect(component.showDecisionActions()).toBe(false);
		});

		it('exposes can* permissions for supervisors', async () => {
			await setupPendingApproval();
			expect(component.isSupervisorOrAdmin).toBe(true);
			expect(component.canReviewAndApprove()).toBe(true);
			expect(component.canReject()).toBe(true);
			expect(component.canReturn()).toBe(true);
			expect(component.hasDecisionActions()).toBe(true);
			expect(component.showDecisionActions()).toBe(true);

			component.reviewApproveOpen.set(true);
			expect(component.showDecisionActions()).toBe(false);
		});

		it('denies all permissions for non-supervisors', async () => {
			await setupPendingApproval({ supervisor: false });
			expect(component.isSupervisorOrAdmin).toBe(false);
			expect(component.canReviewAndApprove()).toBe(false);
			expect(component.canReject()).toBe(false);
			expect(component.canReturn()).toBe(false);
			expect(component.hasDecisionActions()).toBe(false);
		});

		it('returns empty reviewApproveInitialValues', async () => {
			await setup();
			expect(component.reviewApproveInitialValues()).toEqual({
				operationsGrouping: '',
				wsrl1: '',
				wsrl2: '',
				wsrl3: '',
			});
		});
	});

	describe('review and approve', () => {
		const allActions = [RequestAction.APPROVE, RequestAction.REJECT, RequestAction.RETURN];

		it('opens and cancels the review form', async () => {
			await setupPendingApproval({ availableActions: allActions });
			component.onReviewAndApprove();
			expect(component.reviewApproveOpen()).toBe(true);
			component.onReviewApproveCancel();
			expect(component.reviewApproveOpen()).toBe(false);
		});

		it('does not open when lacking permission or decision in flight', async () => {
			await setup();
			component.onReviewAndApprove();
			expect(component.reviewApproveOpen()).toBe(false);

			TestBed.resetTestingModule();
			await setupPendingApproval({ availableActions: allActions });
			component.decisionInFlight.set(true);
			component.onReviewAndApprove();
			expect(component.reviewApproveOpen()).toBe(false);
		});

		it('submits approval, refreshes overview, and clears in-flight state', async () => {
			const refreshed = makeRow({ overallStatus: OverallStatus.APPROVED_IN_PROGRESS });
			const refreshedOverview = makeOverview({ requestCode: 'REQ-1' });
			await setupPendingApproval({ availableActions: allActions });
			service.submitApproval.mockReturnValue(of(refreshed));
			service.getRequestOverview.mockReturnValue(of(refreshedOverview));
			service.getRequestTimeline.mockReturnValue(of([{ detail: 'after approve' }]));
			const rowRefreshed = jest.fn();
			const overviewLoaded = jest.fn();
			component.rowRefreshed.subscribe(rowRefreshed);
			component.overviewLoaded.subscribe(overviewLoaded);
			component.reviewApproveOpen.set(true);

			component.onReviewApproveSubmit(FORM_VALUE);

			expect(service.submitApproval).toHaveBeenCalledWith('REQ-1', {
				decision: 'APPROVED',
				operationsGrouping: 'Ops',
				wsrl1: 'a',
				wsrl2: 'b',
				wsrl3: 'c;d;e',
			});
			expect(alertService.success).toHaveBeenCalledWith('Request approved.');
			expect(rowRefreshed).toHaveBeenCalledWith(refreshed);
			expect(overviewLoaded).toHaveBeenCalledWith(refreshedOverview);
			expect(component.overview()).toBe(refreshedOverview);
			expect(component.reviewApproveOpen()).toBe(false);
			expect(component.decisionInFlight()).toBe(false);
			expect(service.getRequestTimeline).toHaveBeenCalledTimes(2);
			expect(component.timeline()?.[0]?.detail).toBe('after approve');
		});

		it('keeps decisionInFlight until the overview refresh completes', async () => {
			await setupPendingApproval({ availableActions: allActions });
			const refresh = new Subject<SiteCreationOverviewDTO>();
			service.getRequestOverview.mockReturnValue(refresh);

			component.onReviewApproveSubmit(FORM_VALUE);
			expect(component.decisionInFlight()).toBe(true);

			refresh.next(makeOverview());
			expect(component.decisionInFlight()).toBe(true);
			refresh.complete();
			expect(component.decisionInFlight()).toBe(false);
		});

		it('handles approve error', async () => {
			await setupPendingApproval({ availableActions: allActions });
			service.submitApproval.mockReturnValue(throwError(() => new Error('x')));
			const completed = jest.fn();
			component.decisionCompleted.subscribe(completed);

			component.onReviewApproveSubmit(FORM_VALUE);

			expect(alertService.error).toHaveBeenCalledWith(
				'Approve failed. The request may have changed state.',
			);
			expect(completed).toHaveBeenCalled();
			expect(component.decisionInFlight()).toBe(false);
		});

		it('ignores submit without permission or while in flight', async () => {
			await setup();
			component.onReviewApproveSubmit(FORM_VALUE);
			expect(service.submitApproval).not.toHaveBeenCalled();

			TestBed.resetTestingModule();
			await setupPendingApproval({ availableActions: allActions });
			component.decisionInFlight.set(true);
			component.onReviewApproveSubmit(FORM_VALUE);
			expect(service.submitApproval).not.toHaveBeenCalled();
		});
	});

	describe('onDecisionSuccess overview refresh error', () => {
		it('falls back to refreshed row with current stages', async () => {
			const stages = [makeStage({ stageKey: 'GAMMA' })];
			const refreshed = makeRow({ globalName: 'Refreshed' });
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.PENDING_APPROVAL }, stages),
				),
				inputs: {
					availableActions: [RequestAction.APPROVE],
					overallStatus: OverallStatus.PENDING_APPROVAL,
				},
			});
			service.submitApproval.mockReturnValue(of(refreshed));
			service.getRequestOverview.mockReturnValue(throwError(() => new Error('x')));

			component.onReviewApproveSubmit(FORM_VALUE);

			expect(component.overview()).toEqual({ row: refreshed, stages });
			expect(component.decisionInFlight()).toBe(false);
		});

		it('falls back to empty stages when no overview was loaded', async () => {
			const refreshed = makeRow();
			await setup({
				overview: throwError(() => new Error('x')),
				inputs: {
					availableActions: [RequestAction.APPROVE],
					overallStatus: OverallStatus.PENDING_APPROVAL,
				},
			});
			service.submitApproval.mockReturnValue(of(refreshed));
			service.getRequestOverview.mockReturnValue(throwError(() => new Error('x')));

			component.onReviewApproveSubmit(FORM_VALUE);

			expect(component.overview()).toEqual({ row: refreshed, stages: [] });
		});
	});

	describe('onReject', () => {
		const actions = [RequestAction.REJECT, RequestAction.RETURN];

		it('guards against missing permission and in-flight decisions', async () => {
			await setup();
			component.onReject();
			expect(modal.open).not.toHaveBeenCalled();

			TestBed.resetTestingModule();
			await setupPendingApproval({ availableActions: actions });
			component.decisionInFlight.set(true);
			component.onReject();
			expect(modal.open).not.toHaveBeenCalled();
		});

		it('does nothing when the dialog returns null', async () => {
			await setupPendingApproval({ availableActions: actions });
			component.onReject();

			expect(modal.open).toHaveBeenCalledWith(
				expect.anything(),
				expect.objectContaining({
					title: 'Reject request',
					width: '600px',
					data: { mode: 'REJECT', requestCode: 'REQ-1' },
				}),
			);
			expect(service.submitApproval).not.toHaveBeenCalled();
			expect(component.decisionInFlight()).toBe(false);
		});

		it('submits rejection with reason', async () => {
			await setupPendingApproval({ availableActions: actions });
			const refreshed = makeRow();
			modal.open.mockReturnValue({ afterClosed: of({ reason: 'Nope' }) });
			service.submitApproval.mockReturnValue(of(refreshed));
			const rowRefreshed = jest.fn();
			component.rowRefreshed.subscribe(rowRefreshed);

			component.onReject();

			expect(service.submitApproval).toHaveBeenCalledWith('REQ-1', {
				decision: 'REJECTED',
				reason: 'Nope',
			});
			expect(alertService.success).toHaveBeenCalledWith('Request rejected.');
			expect(rowRefreshed).toHaveBeenCalledWith(refreshed);
			expect(component.decisionInFlight()).toBe(false);
		});

		it('omits an empty reason', async () => {
			await setupPendingApproval({ availableActions: actions });
			modal.open.mockReturnValue({ afterClosed: of({ reason: '' }) });

			component.onReject();

			expect(service.submitApproval).toHaveBeenCalledWith('REQ-1', {
				decision: 'REJECTED',
				reason: undefined,
			});
		});

		it('handles reject error', async () => {
			await setupPendingApproval({ availableActions: actions });
			modal.open.mockReturnValue({ afterClosed: of({ reason: 'x' }) });
			service.submitApproval.mockReturnValue(throwError(() => new Error('x')));
			const completed = jest.fn();
			component.decisionCompleted.subscribe(completed);

			component.onReject();

			expect(alertService.error).toHaveBeenCalledWith(
				'Reject failed. The request may have changed state.',
			);
			expect(completed).toHaveBeenCalled();
			expect(component.decisionInFlight()).toBe(false);
		});
	});

	describe('onReturn', () => {
		const actions = [RequestAction.REJECT, RequestAction.RETURN];

		it('guards against missing permission and in-flight decisions', async () => {
			await setup();
			component.onReturn();
			expect(modal.open).not.toHaveBeenCalled();

			TestBed.resetTestingModule();
			await setupPendingApproval({ availableActions: actions });
			component.decisionInFlight.set(true);
			component.onReturn();
			expect(modal.open).not.toHaveBeenCalled();
		});

		it('does nothing when the dialog returns null', async () => {
			await setupPendingApproval({ availableActions: actions });
			component.onReturn();

			expect(modal.open).toHaveBeenCalledWith(
				expect.anything(),
				expect.objectContaining({
					title: 'Return for modification',
					data: { mode: 'RETURN', requestCode: 'REQ-1' },
				}),
			);
			expect(service.returnForModification).not.toHaveBeenCalled();
		});

		it('returns the request for modification', async () => {
			await setupPendingApproval({ availableActions: actions });
			const refreshed = makeRow();
			modal.open.mockReturnValue({ afterClosed: of({ reason: 'Fix it' }) });
			service.returnForModification.mockReturnValue(of(refreshed));
			const rowRefreshed = jest.fn();
			component.rowRefreshed.subscribe(rowRefreshed);

			component.onReturn();

			expect(service.returnForModification).toHaveBeenCalledWith('REQ-1', {
				reason: 'Fix it',
			});
			expect(alertService.success).toHaveBeenCalledWith('Request returned for modification.');
			expect(rowRefreshed).toHaveBeenCalledWith(refreshed);
		});

		it('handles return error', async () => {
			await setupPendingApproval({ availableActions: actions });
			modal.open.mockReturnValue({ afterClosed: of({ reason: 'Fix it' }) });
			service.returnForModification.mockReturnValue(throwError(() => new Error('x')));
			const completed = jest.fn();
			component.decisionCompleted.subscribe(completed);

			component.onReturn();

			expect(alertService.error).toHaveBeenCalledWith(
				'Return failed. The request may have changed state.',
			);
			expect(completed).toHaveBeenCalled();
			expect(component.decisionInFlight()).toBe(false);
		});
	});

	describe('external stage package / enter code', () => {
		const openPcCcStages = (): StageDetailDTO[] => [
			makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
			makeStage({
				stageKey: 'PROFIT_COST_CENTRE',
				status: StageProgressStatus.WAITING_FOR_INPUT,
			}),
		];

		async function setupOpenPcCc(
			overrides: {
				externalStage?: Observable<unknown>;
				overview?: Observable<SiteCreationOverviewDTO>;
				inputs?: Record<string, unknown>;
			} = {},
		): Promise<void> {
			await setup({
				overview:
					overrides.overview ??
					of(
						makeOverview(
							{ overallStatus: OverallStatus.WAITING_FOR_INPUT },
							openPcCcStages(),
						),
					),
				inputs: {
					overallStatus: OverallStatus.WAITING_FOR_INPUT,
					...overrides.inputs,
				},
			});
			if (overrides.externalStage) {
				service.getExternalStage.mockReturnValue(overrides.externalStage);
			}
		}

		it('loads the active MANUAL_CODE_ENTRY stage on init', async () => {
			await setup();
			// Default overview stage is SAP IN_PROGRESS → active external stage is SAP.
			expect(service.getExternalStage).toHaveBeenCalledWith('REQ-1', 'SAP');
			expect(component.activeManualCodeStage()).toBe('SAP');
			expect(component.externalStage()?.guidanceText).toBe('Raise a ticket.');
			expect(component.externalStage()?.packageAvailable).toBe(true);
		});

		it('loads Profit / Cost Centre when that stage is waiting', async () => {
			await setupOpenPcCc();
			expect(service.getExternalStage).toHaveBeenCalledWith('REQ-1', 'PROFIT_COST_CENTRE');
			expect(component.activeManualCodeStage()).toBe('PROFIT_COST_CENTRE');
		});

		it('clears enterCodeError when the active manual-code stage changes', async () => {
			await setupOpenPcCc();
			component.enterCodeError.set('previous stage error');
			component.enterCodeInFlight.set(true);
			expect(component.activeManualCodeStage()).toBe('PROFIT_COST_CENTRE');

			const advanced = makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
				makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
				makeStage({
					stageKey: 'PROFIT_COST_CENTRE',
					status: StageProgressStatus.COMPLETED,
					codeOrReference: 'CFIN-1',
				}),
				makeStage({ stageKey: 'SAP', status: StageProgressStatus.WAITING_FOR_INPUT }),
			]);
			component.overview.set(advanced);
			fixture.detectChanges();

			expect(component.activeManualCodeStage()).toBe('SAP');
			expect(component.enterCodeError()).toBeNull();
			expect(component.enterCodeInFlight()).toBe(false);
		});

		it('loads SAP stage and builds Profit / Cost Centre summary from overview (no prior-stage GET)', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'CFIN-99',
							completedAt: '2026-11-01',
						}),
						makeStage({ stageKey: 'SAP', status: StageProgressStatus.WAITING_FOR_INPUT }),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			service.getExternalStage.mockImplementation((_code: string, stageKey: string) => {
				if (stageKey === 'SAP') {
					return of({ packageAvailable: true, guidanceText: 'Raise SAP ticket.' });
				}
				return of(null);
			});
			fixture.componentRef.setInput('requestCode', 'REQ-SAP');
			fixture.detectChanges();

			expect(component.activeManualCodeStage()).toBe('SAP');
			expect(service.getExternalStage).toHaveBeenCalledWith('REQ-SAP', 'SAP');
			expect(service.getExternalStage).not.toHaveBeenCalledWith(
				'REQ-SAP',
				'PROFIT_COST_CENTRE',
			);
			expect(component.summaryLeadingSections().map(s => s.id)).toEqual([
				'process-profit_cost_centre',
				'process-approval-details',
			]);
			expect(component.summaryLeadingSections()[0].rows).toEqual([
				{ label: 'CFIN Site Code', value: 'CFIN-99' },
				{ label: 'Entry date', value: '11/01/2026' },
			]);
		});

		it('loads Gamma stage and builds SAP / Profit-CC summary from overview (no prior-stage GETs)', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'CFIN-1',
							completedAt: '2026-11-01',
						}),
						makeStage({
							stageKey: 'SAP',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'SAP-77',
							completedAt: '2026-11-12',
						}),
						makeStage({ stageKey: 'GAMMA', status: StageProgressStatus.WAITING_FOR_INPUT }),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			service.getExternalStage.mockImplementation((_code: string, stageKey: string) => {
				if (stageKey === 'GAMMA') {
					return of({ packageAvailable: true, guidanceText: 'Raise Gamma ticket.' });
				}
				return of(null);
			});
			fixture.componentRef.setInput('requestCode', 'REQ-GAMMA');
			fixture.detectChanges();

			expect(component.activeManualCodeStage()).toBe('GAMMA');
			expect(service.getExternalStage).toHaveBeenCalledWith('REQ-GAMMA', 'GAMMA');
			expect(service.getExternalStage).not.toHaveBeenCalledWith('REQ-GAMMA', 'SAP');
			expect(service.getExternalStage).not.toHaveBeenCalledWith(
				'REQ-GAMMA',
				'PROFIT_COST_CENTRE',
			);
			expect(component.summaryLeadingSections().map(s => s.id)).toEqual([
				'process-sap',
				'process-profit_cost_centre',
				'process-approval-details',
			]);
			expect(component.summaryLeadingSections()[0].rows).toEqual([
				{ label: 'SAP Site Code', value: 'SAP-77' },
				{ label: 'Entry date', value: '11/12/2026' },
			]);
		});

		it('does not activate SKIPPED Gamma when SAP is completed', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
						}),
						makeStage({ stageKey: 'SAP', status: StageProgressStatus.COMPLETED }),
						makeStage({ stageKey: 'GAMMA', status: StageProgressStatus.SKIPPED }),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});

			expect(component.activeManualCodeStage()).toBeNull();
			expect(component.showExternalStage()).toBe(false);
			expect(component.summaryLeadingSections().map(s => s.id)).toContain(
				'process-profit_cost_centre',
			);
		});

		it('hides the wizard external panel once all MANUAL_CODE_ENTRY stages are completed', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.APPROVED_IN_PROGRESS }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'CFIN-1',
							completedAt: '2026-11-17',
						}),
						makeStage({
							stageKey: 'SAP',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'SAP-1',
							completedAt: '2026-11-17',
						}),
						makeStage({
							stageKey: 'GAMMA',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'GAMM56711',
							completedAt: '2026-11-17',
						}),
						makeStage({ stageKey: 'DONE', status: StageProgressStatus.COMPLETED }),
					]),
				),
				inputs: { overallStatus: OverallStatus.APPROVED_IN_PROGRESS },
			});

			expect(component.activeManualCodeStage()).toBeNull();
			expect(component.showExternalStage()).toBe(false);
			expect(component.summaryLeadingSections().map(s => s.id)).toEqual([
				'process-gamma',
				'process-sap',
				'process-profit_cost_centre',
				'process-approval-details',
			]);
		});

		it('hides external stage on 403 from stage GET', async () => {
			await TestBed.resetTestingModule();
			service = {
				getRequestOverview: jest.fn(() => of(makeOverview())),
				getExternalStage: jest.fn(() =>
					throwError(() => new HttpErrorResponse({ status: 403 })),
				),
				enterStageCode: jest.fn(),
				downloadStagePackage: jest.fn(),
				getRequestTimeline: jest.fn(() => of([])),
				submitApproval: jest.fn(() => of(makeRow())),
				returnForModification: jest.fn(() => of(makeRow())),
			};
			await TestBed.configureTestingModule({
				imports: [SiteCreationDetailsComponent],
				providers: [
					provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
					{ provide: SiteCreationService, useValue: service },
					{ provide: AccountService, useValue: { hasAnyAuthority: () => false } },
					{
						provide: AlertService,
						useValue: { success: jest.fn(), error: jest.fn(), get: () => [] },
					},
					{ provide: Modal, useValue: { open: jest.fn(() => ({ afterClosed: of(null) })) } },
				],
			})
				.overrideComponent(SiteCreationDetailsComponent, {
					set: { template: '', imports: [] },
				})
				.compileComponents();
			const next = TestBed.createComponent(SiteCreationDetailsComponent);
			next.componentRef.setInput('requestCode', 'REQ-403');
			next.detectChanges();
			expect(next.componentInstance.externalStageHidden()).toBe(true);
		});

		it('hides external stage on 404 from stage GET', async () => {
			await setupOpenPcCc();
			service.getExternalStage.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status: 404 })),
			);
			fixture.componentRef.setInput('requestCode', 'REQ-404');
			fixture.detectChanges();
			expect(component.externalStageHidden()).toBe(true);
			expect(component.showExternalStage()).toBe(false);
		});

		it('keeps external stage visible when GET fails with a non-403/404 error', async () => {
			await setupOpenPcCc();
			component.externalStage.set({ packageAvailable: true, guidanceText: 'Keep me' });
			service.getExternalStage.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status: 500 })),
			);
			fixture.componentRef.setInput('requestCode', 'REQ-500');
			fixture.detectChanges();
			expect(component.externalStageHidden()).toBe(false);
		});

		it('ignores non-HTTP errors from stage GET without hiding the panel', async () => {
			await setupOpenPcCc();
			service.getExternalStage.mockReturnValue(throwError(() => new Error('network')));
			fixture.componentRef.setInput('requestCode', 'REQ-NET');
			fixture.detectChanges();
			expect(component.externalStageHidden()).toBe(false);
		});

		it('shows the external panel from a loaded stage payload alone', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.DRAFT }, [
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.IN_PROGRESS,
						}),
					]),
				),
				inputs: {
					overallStatus: OverallStatus.DRAFT,
				},
			});
			component.externalStage.set({ guidanceText: 'Only guidance', packageAvailable: false });
			// IN_PROGRESS without ENTER_CODE → canEnterCode false; download still shown.
			expect(component.canEnterCode()).toBe(false);
			expect(component.showDownloadPackage()).toBe(true);
			expect(component.showExternalStage()).toBe(true);

			component.externalStageHidden.set(true);
			expect(component.showExternalStage()).toBe(false);
		});

		it('shows download disabled when packageAvailable is false on an open stage', async () => {
			await setupOpenPcCc();
			component.externalStage.set({
				packageAvailable: false,
				guidanceText: 'Raise a ticket.',
			});
			expect(component.showDownloadPackage()).toBe(true);
			expect(component.canDownloadPackage()).toBe(false);
			expect(component.canEnterCode()).toBe(true);
		});

		it('allows enter code for PENDING and WAITING_EXTERNAL overview statuses', async () => {
			await setup({
				overview: of(
					makeOverview({}, [
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.PENDING,
						}),
					]),
				),
			});
			expect(component.canEnterCode()).toBe(true);

			await TestBed.resetTestingModule();
			await setup({
				overview: of(
					makeOverview({}, [
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.WAITING_EXTERNAL,
						}),
					]),
				),
			});
			expect(component.canEnterCode()).toBe(true);
		});

		it('enables download when packageAvailable is true', async () => {
			await setupOpenPcCc();
			expect(component.showDownloadPackage()).toBe(true);
			expect(component.canDownloadPackage()).toBe(true);
			expect(component.canEnterCode()).toBe(true);
			expect(component.showExternalStage()).toBe(true);
		});

		it('disables download when packageAvailable is false and hides actions when completed', async () => {
			await setupOpenPcCc();
			component.externalStage.set({ packageAvailable: false, code: 'CFIN-9' });
			expect(component.isExternalStageCompleted()).toBe(true);
			expect(component.canEnterCode()).toBe(false);
			expect(component.showDownloadPackage()).toBe(false);
			expect(component.canDownloadPackage()).toBe(false);
			expect(component.showExternalStage()).toBe(true);
		});

		it('hides the wizard external panel when the only MANUAL_CODE_ENTRY stage is already completed', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'CFIN-9',
						}),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			expect(component.activeManualCodeStage()).toBeNull();
			expect(component.showExternalStage()).toBe(false);
		});

		it('falls back to ENTER_CODE available action when overview status is IN_PROGRESS', async () => {
			await setup({
				overview: of(
					makeOverview({}, [
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.IN_PROGRESS,
						}),
					]),
				),
				inputs: { availableActions: [RequestAction.ENTER_CODE] },
			});
			expect(component.canEnterCode()).toBe(true);
		});

		it('guards enter code when in flight, not allowed, or wrong stage', async () => {
			await setupOpenPcCc();
			component.enterCodeInFlight.set(true);
			component.onEnterCode('PROFIT_COST_CENTRE');
			expect(modal.open).not.toHaveBeenCalled();

			component.enterCodeInFlight.set(false);
			component.externalStageHidden.set(true);
			component.onEnterCode('PROFIT_COST_CENTRE');
			expect(modal.open).not.toHaveBeenCalled();

			// SAP is not the active MANUAL_CODE_ENTRY stage while PC/CC is waiting.
			component.externalStageHidden.set(false);
			component.onEnterCode('SAP');
			expect(modal.open).not.toHaveBeenCalled();
		});

		it('enters SAP Site Code when SAP is the active stage', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
						}),
						makeStage({ stageKey: 'SAP', status: StageProgressStatus.WAITING_FOR_INPUT }),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			service.enterStageCode.mockReturnValue(
				of({ code: 'SAP-42', packageAvailable: false, entryDate: '2026-11-11' }),
			);
			const refreshed = makeOverview({ globalName: 'After SAP' }, [
				makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
				makeStage({ stageKey: 'PROFIT_COST_CENTRE', status: StageProgressStatus.COMPLETED }),
				makeStage({
					stageKey: 'SAP',
					status: StageProgressStatus.COMPLETED,
					codeOrReference: 'SAP-42',
				}),
			]);
			service.getRequestOverview.mockReturnValue(of(refreshed));
			modal.open.mockReturnValue({ afterClosed: of({ code: 'SAP-42' }) });

			component.onEnterCode('SAP');

			expect(modal.open).toHaveBeenCalledWith(
				expect.anything(),
				expect.objectContaining({
					title: 'Enter SAP Site Code',
					data: expect.objectContaining({
						codeLabel: 'SAP Site Code',
						codePlaceholder: 'Enter SAP Site Code',
					}),
				}),
			);
			expect(service.enterStageCode).toHaveBeenCalledWith('REQ-1', 'SAP', { code: 'SAP-42' });
			expect(alertService.success).toHaveBeenCalledWith('SAP Site Code entered.');
		});

		it('enters Gamma Site Code when Gamma is the active stage', async () => {
			await setup({
				overview: of(
					makeOverview({ overallStatus: OverallStatus.WAITING_FOR_INPUT }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
						}),
						makeStage({ stageKey: 'SAP', status: StageProgressStatus.COMPLETED }),
						makeStage({ stageKey: 'GAMMA', status: StageProgressStatus.WAITING_FOR_INPUT }),
					]),
				),
				inputs: { overallStatus: OverallStatus.WAITING_FOR_INPUT },
			});
			service.enterStageCode.mockReturnValue(
				of({ code: 'GAMMA-9', packageAvailable: false, entryDate: '2026-11-16' }),
			);
			service.getRequestOverview.mockReturnValue(
				of(
					makeOverview({ globalName: 'After Gamma' }, [
						makeStage({ stageKey: 'LM_PROCESS', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'PROFIT_COST_CENTRE',
							status: StageProgressStatus.COMPLETED,
						}),
						makeStage({ stageKey: 'SAP', status: StageProgressStatus.COMPLETED }),
						makeStage({
							stageKey: 'GAMMA',
							status: StageProgressStatus.COMPLETED,
							codeOrReference: 'GAMMA-9',
						}),
					]),
				),
			);
			modal.open.mockReturnValue({ afterClosed: of({ code: 'GAMMA-9' }) });

			component.onEnterCode('GAMMA');

			expect(modal.open).toHaveBeenCalledWith(
				expect.anything(),
				expect.objectContaining({
					title: 'Enter Gamma Site Code',
					data: expect.objectContaining({
						codeLabel: 'Gamma Site Code',
						codePlaceholder: 'Enter Gamma Site Code',
					}),
				}),
			);
			expect(service.enterStageCode).toHaveBeenCalledWith('REQ-1', 'GAMMA', { code: 'GAMMA-9' });
			expect(alertService.success).toHaveBeenCalledWith('Gamma Site Code entered.');
		});

		it('does nothing when enter-code dialog is cancelled', async () => {
			await setupOpenPcCc();
			modal.open.mockReturnValue({ afterClosed: of(null) });
			component.onEnterCode('PROFIT_COST_CENTRE');
			expect(service.enterStageCode).not.toHaveBeenCalled();
		});

		it('enters code, refreshes overview, and emits completion', async () => {
			const refreshed = makeOverview({ globalName: 'After code' }, openPcCcStages());
			await setupOpenPcCc();
			service.getRequestOverview.mockReturnValue(of(refreshed));
			modal.open.mockReturnValue({ afterClosed: of({ code: 'CFIN-42' }) });
			const rowRefreshed = jest.fn();
			const completed = jest.fn();
			component.rowRefreshed.subscribe(rowRefreshed);
			component.decisionCompleted.subscribe(completed);

			component.onEnterCode('PROFIT_COST_CENTRE');

			expect(service.enterStageCode).toHaveBeenCalledWith('REQ-1', 'PROFIT_COST_CENTRE', {
				code: 'CFIN-42',
			});
			expect(component.externalStage()?.code).toBe('CFIN-1');
			expect(alertService.success).toHaveBeenCalledWith('CFIN Site Code entered.');
			expect(component.overview()).toBe(refreshed);
			expect(rowRefreshed).toHaveBeenCalledWith(refreshed.row);
			expect(completed).toHaveBeenCalled();
			expect(component.enterCodeInFlight()).toBe(false);
			expect(component.enterCodeError()).toBeNull();
		});

		it('still succeeds when overview refresh fails after enter code', async () => {
			await setupOpenPcCc();
			service.getRequestOverview.mockReturnValue(throwError(() => new Error('x')));
			modal.open.mockReturnValue({ afterClosed: of({ code: 'CFIN-42' }) });

			component.onEnterCode('PROFIT_COST_CENTRE');

			expect(alertService.success).toHaveBeenCalledWith('CFIN Site Code entered.');
			expect(component.enterCodeInFlight()).toBe(false);
			expect(component.isExternalStageCompleted()).toBe(true);
		});

		it.each([
			[400, 'Invalid or blank code.'],
			[403, 'You do not have permission to enter the code.'],
			[409, 'This stage no longer accepts a code.'],
			[500, 'Enter Code failed. Please try again.'],
		])('maps enter-code HTTP %s to the inline error', async (status, message) => {
			await setupOpenPcCc();
			modal.open.mockReturnValue({ afterClosed: of({ code: 'BAD' }) });
			service.enterStageCode.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status })),
			);

			component.onEnterCode('PROFIT_COST_CENTRE');

			expect(component.enterCodeError()).toBe(message);
			expect(alertService.error).not.toHaveBeenCalled();
			expect(component.enterCodeInFlight()).toBe(false);
		});

		it('surfaces the BE message for duplicate Enter Code 400 responses', async () => {
			await setupOpenPcCc();
			const backendMessage =
				'ERROR: The CFIN Code value provided is duplicated. There is already another location defined with the same CFIN Code.';
			modal.open.mockReturnValue({ afterClosed: of({ code: 'DUP-1' }) });
			service.enterStageCode.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: {
								code: 400,
								message: backendMessage,
								status: 'BAD_REQUEST',
							},
						}),
				),
			);

			component.onEnterCode('PROFIT_COST_CENTRE');

			expect(component.enterCodeError()).toBe(backendMessage);
			expect(alertService.error).not.toHaveBeenCalled();
			expect(component.enterCodeInFlight()).toBe(false);
		});

		it('sets an inline error for non-HTTP enter-code failures', async () => {
			await setupOpenPcCc();
			modal.open.mockReturnValue({ afterClosed: of({ code: 'BAD' }) });
			service.enterStageCode.mockReturnValue(throwError(() => new Error('boom')));

			component.onEnterCode('PROFIT_COST_CENTRE');

			expect(component.enterCodeError()).toBe('Enter Code failed. Please try again.');
			expect(alertService.error).not.toHaveBeenCalled();
		});

		it('guards download when in flight, disabled, or wrong stage', async () => {
			await setupOpenPcCc();
			component.downloadInFlight.set(true);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			expect(service.downloadStagePackage).not.toHaveBeenCalled();

			component.downloadInFlight.set(false);
			component.externalStage.set({ packageAvailable: false });
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			expect(service.downloadStagePackage).not.toHaveBeenCalled();

			// Wrong stage while PC/CC is active.
			component.externalStage.set({ packageAvailable: true });
			component.onDownloadPackage('SAP');
			expect(service.downloadStagePackage).not.toHaveBeenCalled();
		});

		it('downloads the package using Content-Disposition filename', async () => {
			await setupOpenPcCc();
			(fileSaver.saveAs as jest.Mock).mockClear();
			service.downloadStagePackage.mockReturnValue(
				of({
					body: new Blob(['xlsx']),
					headers: {
						get: () => 'attachment; filename="CC-PC_REQ-1.xlsx"',
					},
				}),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');

			expect(service.downloadStagePackage).toHaveBeenCalledWith('REQ-1', 'PROFIT_COST_CENTRE');
			expect(fileSaver.saveAs).toHaveBeenCalled();
			const [, filename] = (fileSaver.saveAs as jest.Mock).mock.calls[0];
			expect(filename).toBe('CC-PC_REQ-1.xlsx');
			expect(component.downloadInFlight()).toBe(false);
		});

		it('falls back to a default filename when Content-Disposition is missing', async () => {
			await setupOpenPcCc();
			(fileSaver.saveAs as jest.Mock).mockClear();
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			expect(fileSaver.saveAs).toHaveBeenCalled();
			const [, filename] = (fileSaver.saveAs as jest.Mock).mock.calls[0];
			expect(filename).toBe('CC-PC_REQ-1.xlsx');
		});

		it('alerts when the download body is empty', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				of({ body: null, headers: { get: () => null } }),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');

			expect(alertService.error).toHaveBeenCalledWith('Package download failed. Empty file.');
			expect(component.downloadInFlight()).toBe(false);
		});

		it('alerts when package step is not available (JSON error body)', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: { errorKey: 'SITE_CREATION_STEP_NOT_AVAILABLE' },
						}),
				),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);
			expect(component.downloadInFlight()).toBe(false);
		});

		it('alerts when package step is not available (blob error body)', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: jsonBlob({ message: 'SITE_CREATION_STEP_NOT_AVAILABLE' }),
						}),
				),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);
		});

		it('alerts when package step is not available (string error body)', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: 'SITE_CREATION_STEP_NOT_AVAILABLE',
						}),
				),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);
		});

		it('uses a generic alert for unparseable blob and string download errors', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 500,
							error: jsonBlob('not-json'),
						}),
				),
			);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download failed. Please try again.',
			);

			alertService.error.mockClear();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 500,
							error: '{bad',
						}),
				),
			);
			component.externalStage.set({ packageAvailable: true });
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download failed. Please try again.',
			);
		});

		it('alerts when download returns 409', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status: 409 })),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is no longer available.',
			);
		});

		it('hides external stage when download returns 403', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status: 403 })),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(component.externalStageHidden()).toBe(true);
			expect(component.externalStage()).toBeNull();
		});

		it('hides external stage when download returns 404', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(() => new HttpErrorResponse({ status: 404 })),
			);

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(component.externalStageHidden()).toBe(true);
			expect(component.externalStage()).toBeNull();
		});

		it('alerts for non-HTTP download failures', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(throwError(() => new Error('x')));

			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();

			expect(alertService.error).toHaveBeenCalledWith(
				'Package download failed. Please try again.',
			);
		});

		it('reads errorKey from title/detail JSON fields', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: { title: 'SITE_CREATION_STEP_NOT_AVAILABLE' },
						}),
				),
			);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);

			alertService.error.mockClear();
			component.externalStage.set({ packageAvailable: true });
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: { detail: 'SITE_CREATION_STEP_NOT_AVAILABLE' },
						}),
				),
			);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);
		});

		it('parses JSON string error bodies and ignores empty object keys', async () => {
			await setupOpenPcCc();
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 400,
							error: JSON.stringify({
								errorKey: 'SITE_CREATION_STEP_NOT_AVAILABLE',
							}),
						}),
				),
			);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download is not available for this stage.',
			);

			alertService.error.mockClear();
			component.externalStage.set({ packageAvailable: true });
			service.downloadStagePackage.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 500,
							error: { message: '   ', errorKey: '' },
						}),
				),
			);
			component.onDownloadPackage('PROFIT_COST_CENTRE');
			await flushAsync();
			expect(alertService.error).toHaveBeenCalledWith(
				'Package download failed. Please try again.',
			);
		});
	});
});
