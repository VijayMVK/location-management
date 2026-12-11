import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createComponent, EnvironmentInjector, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, provideRouter, Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { ModalFooter, ModalRef, ModalSlots } from '@avolta-ag/ng-library/components/modal';
import { Scroll } from '@avolta-ag/ng-library/components/scroll';
import { Viewport } from '@avolta-ag/ng-library/utils';
import { IAirport } from 'app/shared/models/airport.model';
import { ICity } from 'app/shared/models/city.model';
import { LOCATION_BRANDS } from 'app/shared/constants/location-management-form.constants';
import { NEVER, of, Subject, throwError } from 'rxjs';
import dayjs from 'dayjs/esm';
import { environment } from 'src/environments/environment';
import { SC_API_URL } from '../../services/site-creation.service';
import { SiteCreationService } from '../../services';
import {
	SiteCreationWizardStepIndex,
	WIZARD_STEP_INDEX_ROUTE_DATA_KEY,
	WIZARD_STEP_LABEL,
	WIZARD_STEP_LIST,
	WizardStepStatus,
} from './constants';
import {
	CompanySelectionStepResult,
	EnrichmentStepResult,
	LocationClassificationStepResult,
	OperationalScheduleDetailsStepResult,
	PhysicalLocationStepResult,
} from './models';
import { SiteCreationRequest } from './models/site-creation.model';
import { SiteCreationEditComponent } from './site-creation-edit.component';
import { SiteCreationEditService } from './site-creation-edit.service';
import { SiteCreationWizardEnrichmentComponent } from './step-components/site-creation-wizard-enrichment/site-creation-wizard-enrichment.component';
import { SiteCreationWizardCompanySelectionComponent } from './step-components/site-creation-wizard-company-selection/site-creation-wizard-company-selection.component';
import { flushLocationClassificationLookups } from './step-components/site-creation-wizard-location-classification/location-classification-lookups.testing';
import {
	DEFAULT_COST_CENTER_CATEGORY,
	KITCHEN_SITE_TYPE,
	SHOP_SITE_TYPE,
	SiteCreationWizardLocationClassificationComponent,
} from './step-components/site-creation-wizard-location-classification/site-creation-wizard-location-classification.component';
import { SiteCreationWizardLocationIdentityComponent } from './step-components/site-creation-wizard-location-identity/site-creation-wizard-location-identity.component';
import {
	OPENED_SHOP_STATUS_CODE,
	PLANNED_SHOP_STATUS_CODE,
} from './step-components/site-creation-wizard-operational-schedule-details/operational-schedule.constants';
import {
	LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL,
	SC_API_LOCATION_STATUS_OPTIONS_URL,
} from './step-components/site-creation-wizard-operational-schedule-details/operational-schedule-details.service';
import { SiteCreationWizardOperationalScheduleDetailsComponent } from './step-components/site-creation-wizard-operational-schedule-details/site-creation-wizard-operational-schedule-details.component';
import { SC_API_SCHENGEN_OPTIONS_URL } from './step-components/site-creation-wizard-physical-location/site-creation-wizard-physical-location-data.service';
import { SiteCreationWizardPhysicalLocationComponent } from './step-components/site-creation-wizard-physical-location/site-creation-wizard-physical-location.component';
import { SiteCreationWizardSummaryComponent } from './step-components/site-creation-wizard-summary/site-creation-wizard-summary.component';

const LOCATION_API_URL = `${environment.serverApiUrl}api/sm`;
const LOOKUP_API_URL = `${LOCATION_API_URL}/enums`;

function createRequestWithCompanySelection(requestCode: string): SiteCreationRequest {
	const request = new SiteCreationRequest();
	request.requestCode = requestCode;
	request.companySelection = {
		company: {
			id: 'company-1',
			code: 'CH01',
			name: 'Swiss Retail',
			group: 'Dufry',
			cfinCode: 'CF01',
			region: { id: 1, code: 'RE1', name: 'Europe, Middle East & Africa' },
			subregion: { id: 11, code: 'CE', name: 'Central Europe' },
			country: { id: 101, code: 'CH', name: 'Switzerland' },
			cluster: { id: 21, code: 'ALP', name: 'Alpine' },
			businessUnit: { id: 31, code: 'RET', name: 'Retail' },
		},
		country: { id: 101, name: 'Switzerland', code: 'CH', codeIso: 'CHE', codeAlternative: 'CHE' },
		operation: { id: 41, name: 'Zurich Airport' },
		branch: null,
		backOffice: null,
	};
	request.locationClassification = {
		siteType: 'Location',
		siteType2: SHOP_SITE_TYPE,
		businessType: 'Retail',
	} as LocationClassificationStepResult;
	return request;
}

function flushPhysicalLocationLookups(http: HttpTestingController, detectChanges: () => void): void {
	const responses: Record<string, unknown> = {
		'/country-cities': [{ id: 101, label: 'Zurich' } satisfies ICity],
		'/airport-by-country-and-operation': [
			{
				id: 201,
				label: 'Zurich Airport',
				cities: [{ id: 101, label: 'Zurich' }],
				type: { id: 1, name: 'Airport' },
			} satisfies IAirport,
		],
		'/passenger-types': [{ id: 301, code: 'DEPARTURES', description: 'Departures' }],
		'/airport-terminal/201': [{ id: 401, code: 'T1', name: 'Terminal 1' }],
	};

	let idleBatches = 0;
	for (let batch = 0; batch < 10; batch++) {
		const requests = http.match(request =>
			Object.keys(responses).some(path => request.url.includes(path)),
		);
		for (const request of requests) {
			const path = Object.keys(responses).find(candidate => request.request.url.includes(candidate));
			if (!path) {
				throw new Error(`Unexpected physical-location lookup: ${request.request.urlWithParams}`);
			}
			request.flush(responses[path]);
		}

		detectChanges();
		TestBed.flushEffects();
		detectChanges();
		const schengenRequests = http.match(request => request.url === SC_API_SCHENGEN_OPTIONS_URL);
		for (const request of schengenRequests) {
			request.flush([{ id: 501, code: 'SCHENGEN' }]);
		}
		detectChanges();
		TestBed.flushEffects();
		detectChanges();

		if (!requests.length && !schengenRequests.length) {
			if (++idleBatches < 2) {
				continue;
			}
			const unexpectedRequests = http.match(() => true);
			if (unexpectedRequests.length) {
				throw new Error(
					`Unexpected pending physical-location lookups: ${unexpectedRequests
						.map(request => request.request.urlWithParams)
						.join(', ')}`,
				);
			}
			return;
		}
		idleBatches = 0;
	}
	throw new Error('Physical-location lookups did not settle after 10 request batches.');
}

describe('SiteCreationEditComponent', () => {
	let component: SiteCreationEditComponent;
	let fixture: ComponentFixture<SiteCreationEditComponent>;
	let closeModal: jest.Mock;
	let firstChild: jest.SpyInstance;

	beforeEach(async () => {
		closeModal = jest.fn();
		await TestBed.configureTestingModule({
			imports: [SiteCreationEditComponent],
			providers: [
				provideRouter([]),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				provideHttpClient(),
				provideHttpClientTesting(),
				{ provide: ModalRef, useValue: { close: closeModal } },
				{ provide: ModalSlots, useValue: new ModalSlots() },
			],
		})
			.overrideComponent(SiteCreationEditComponent, {
				set: {
					providers: [SiteCreationEditService],
				},
			})
			.overrideComponent(ModalFooter, { set: { template: '<ng-content></ng-content>' } })
			.overrideComponent(SiteCreationWizardCompanySelectionComponent, {
				set: { template: '' },
			})
			.overrideComponent(SiteCreationWizardLocationClassificationComponent, {
				set: { template: '' },
			})
			.overrideComponent(SiteCreationWizardLocationIdentityComponent, {
				set: { template: '' },
			})
			.overrideComponent(SiteCreationWizardPhysicalLocationComponent, {
				set: { template: '' },
			})
			.overrideComponent(SiteCreationWizardOperationalScheduleDetailsComponent, {
				set: { template: '' },
			})
			.overrideComponent(SiteCreationWizardEnrichmentComponent, {
				set: { template: '' },
			})
			.compileComponents();

		// Initialize the modal's viewport observer outside the draft tests' fake clock.
		TestBed.inject(Viewport);
		const siteService = TestBed.inject(SiteCreationService);
		const getRequest = siteService.getSiteCreationRequest.bind(siteService);
		jest.spyOn(siteService, 'getSiteCreationRequest')
			.mockImplementation(requestCode => requestCode ? getRequest(requestCode) : NEVER);
		jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		const childSnapshot = new ActivatedRouteSnapshot();
		childSnapshot.data = {};
		firstChild = jest.spyOn(TestBed.inject(ActivatedRoute).snapshot, 'firstChild', 'get')
			.mockReturnValue(childSnapshot);
		fixture = TestBed.createComponent(SiteCreationEditComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('provides separate keyboard-focusable scroll regions for the sidebar and request form', () => {
		const scrollRegions = fixture.debugElement.queryAll(By.directive(Scroll));

		expect(scrollRegions).toHaveLength(2);
		expect(scrollRegions[0].nativeElement.matches('aside.wizard-sidebar')).toBe(true);
		expect(scrollRegions[1].nativeElement.matches('section.wizard-content')).toBe(true);
		for (const region of scrollRegions) {
			expect(region.nativeElement.getAttribute('tabindex')).toBe('0');
			expect(region.nativeElement.getAttribute('aria-label')).toBeTruthy();
			expect(region.nativeElement.contains(fixture.nativeElement.querySelector('av-modal-footer')))
				.toBe(false);
		}
	});

	it('should build the wizard steps and navigate to the current step when a request is loaded', async () => {
		firstChild.mockReturnValue(null);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		const request = new SiteCreationRequest();
		request.wizardSteps.set(WIZARD_STEP_LABEL.COMPANY_SELECTION, WizardStepStatus.COMPLETED);
		request.wizardSteps.set(WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION, WizardStepStatus.CURRENT);

		service.siteCreationRequest.set(request);
		TestBed.flushEffects();

		expect(component.wizardSteps()).toHaveLength(WIZARD_STEP_LIST.length);
		expect(component.wizardSteps()[SiteCreationWizardStepIndex.COMPANY_SELECTION]).toMatchObject({
			label: WIZARD_STEP_LABEL.COMPANY_SELECTION,
			stepStatus: WizardStepStatus.COMPLETED,
			status: 'completed',
			tag: { label: 'Completed', severity: 'completed' },
		});
		expect(component.wizardSteps()[SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION]).toMatchObject({
			label: WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION,
			stepStatus: WizardStepStatus.CURRENT,
			status: 'active',
			tag: { label: 'In Progress', severity: 'in-progress' },
		});
		expect(navigate).toHaveBeenCalledTimes(1);
		expect(navigate).toHaveBeenCalledWith(['location-classification'], {
			relativeTo: TestBed.inject(ActivatedRoute),
			replaceUrl: true,
		});
		expect(component.isLoading()).toBe(true);

		await Promise.resolve();
		await Promise.resolve();

		expect(component.isLoading()).toBe(false);
	});

	it('preserves a directly linked wizard step when an existing modal request loads', () => {
		fixture.destroy();
		jest.spyOn(TestBed.inject(ActivatedRoute).snapshot.paramMap, 'get').mockReturnValue('REQ-7');
		const childSnapshot = new ActivatedRouteSnapshot();
		childSnapshot.data = { [WIZARD_STEP_INDEX_ROUTE_DATA_KEY]: SiteCreationWizardStepIndex.PHYSICAL_LOCATION };
		firstChild.mockReturnValue(childSnapshot);
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
		navigate.mockClear();
		fixture = TestBed.createComponent(SiteCreationEditComponent);
		component = fixture.componentInstance;
		TestBed.inject(HttpTestingController).expectOne(`${SC_API_URL}requests/REQ-7`).flush({
			requestCode: 'REQ-7',
			wizardSteps: [{ label: 'Company Selection', status: 'CURRENT' }],
		});
		fixture.detectChanges();

		expect(component.activeIndex()).toBe(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);
		expect(component.isLoading()).toBe(false);
		expect(navigate).not.toHaveBeenCalled();
	});

	it.each(['loading', 'failed'] as const)(
		'blocks routed forms, navigation and persistence while initialization is %s but allows closing',
		fakeAsync(state => {
			fixture.destroy();
			jest.spyOn(TestBed.inject(ActivatedRoute).snapshot.paramMap, 'get').mockReturnValue('REQ-7');
			fixture = TestBed.createComponent(SiteCreationEditComponent);
			component = fixture.componentInstance;
			fixture.detectChanges();
			const http = TestBed.inject(HttpTestingController);
			const load = http.expectOne(`${SC_API_URL}requests/REQ-7`);
			if (state === 'failed') {
				load.flush({}, { status: 500, statusText: 'Server Error' });
			}
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			service.registerActiveStep({
				isValid: signal(true),
				result: signal({}),
				getDraftResult: () => ({}),
			});
			const save = jest.spyOn(service, 'saveSiteCreationRequest');
			const saveDraft = jest.spyOn(service, 'saveDraftSiteCreationRequest');
			const submit = jest.spyOn(service, 'submitForApproval');
			const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
			navigate.mockClear();
			fixture.detectChanges();

			expect(fixture.debugElement.query(By.css('router-outlet'))).toBeNull();
			expect(fixture.debugElement.query(By.css('app-site-creation-stepper'))).toBeNull();
			for (const button of fixture.debugElement.queryAll(By.css('av-modal-footer av-button'))) {
				expect(button.componentInstance.disabled()).toBe(true);
			}
			if (state === 'failed') {
				expect(component.isLoading()).toBe(false);
				const alert = fixture.debugElement.query(By.css('av-alert[severity="negative"]'));
				expect(alert.nativeElement.textContent)
					.toContain('Unable to load request. Please close and try again.');
				expect(alert.componentInstance.closable()).toBe(false);
			}

			component.saveDraft();
			component.onWizardNext();
			component.onWizardSubmit();
			component.onBack();
			component.onStepChange(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);
			tick(180);

			expect(save).not.toHaveBeenCalled();
			expect(saveDraft).not.toHaveBeenCalled();
			expect(submit).not.toHaveBeenCalled();
			expect(navigate).not.toHaveBeenCalled();
			component.cancelEditing();
			expect(closeModal).toHaveBeenCalledTimes(1);
			http.verify();
		}),
	);

	it('closes the modal when cancel is requested', () => {
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

		component.cancelEditing();

		expect(closeModal).toHaveBeenCalledTimes(1);
		expect(navigate).not.toHaveBeenCalled();
	});

	it.each(['isSavingDraft', 'isSavingStep', 'isSubmitting'] as const)(
		'does not close the modal while %s',
		state => {
			component[state].set(true);
			component.cancelEditing();
			expect(closeModal).not.toHaveBeenCalled();
		},
	);

	it('navigates within the modal when a summary section requests a step', () => {
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		service.stepNavigation.next(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);
		expect(navigate).toHaveBeenCalledWith(['physical-location'], {
			relativeTo: TestBed.inject(ActivatedRoute),
			replaceUrl: false,
		});
		expect(closeModal).not.toHaveBeenCalled();
	});

	it('should navigate to the previous wizard step', () => {
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		fixture.debugElement.injector.get(SiteCreationEditService)
			.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		jest.spyOn(component, 'activeIndex').mockReturnValue(
			SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION,
		);

		component.onBack();

		expect(navigate).toHaveBeenCalledTimes(1);
		expect(navigate).toHaveBeenCalledWith(['company-selection'], {
			relativeTo: TestBed.inject(ActivatedRoute),
			replaceUrl: false,
		});
	});

	it('should check submission validity and stay on the wizard when incomplete', () => {
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		const submit = jest.spyOn(service, 'submitForApproval');
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

		component.onWizardSubmit();

		expect(submit).not.toHaveBeenCalled();
		expect(navigate).not.toHaveBeenCalled();
	});

	it('submits the summary confirmation once, reports failure and closes only after success', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		const request = createRequestWithCompanySelection('REQ 7');
		request.locationIdentity = { localName: 'Shop', erpsDestination: 'SAP' };
		request.physicalLocation = {
			city: null,
			transitLocation: null,
			terminal: null,
			terminalPassengerType: null,
			gate: null,
			address: null,
			postCode: null,
			securityZone: null,
			concourse: null,
			schengenStatus: null,
		};
		request.operationalScheduleDetails = {
			reportingCurrency: null,
			totalOperationalSpace: null,
			pex: false,
			locationStatus: null,
			openingDate: null,
			projectedOpeningDate: null,
			reportingActiveStatus: null,
		};
		for (const step of WIZARD_STEP_LIST.slice(0, SiteCreationWizardStepIndex.ENRICHMENT)) {
			request.wizardSteps.set(step, WizardStepStatus.COMPLETED);
		}
		request.wizardSteps.set(WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS, WizardStepStatus.CURRENT);
		service.siteCreationRequest.set(request);
		const summaryRef = createComponent(SiteCreationWizardSummaryComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => summaryRef.destroy());
		jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.SUMMARY);
		jest.spyOn(component, 'isLastStep').mockReturnValue(true);
		fixture.detectChanges();
		tick();
		expect(fixture.debugElement.query(By.css('av-button[label="Submit for Approval"]'))).not.toBeNull();
		expect(fixture.debugElement.query(By.css('av-button[label="Save as Draft"]'))).toBeNull();
		expect(fixture.debugElement.query(By.css('av-button[label="Next"]'))).toBeNull();
		summaryRef.instance.confirmationForm.controls.confirmation.setValue(true);
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
		navigate.mockClear();

		fixture.detectChanges();
		expect(
			fixture.debugElement
				.query(By.css('av-button[label="Submit for Approval"]'))
				.componentInstance.disabled(),
		).toBe(true);
		let submitError: Error;
		const validStep = jest.spyOn(service, 'isActiveStepValid').mockReturnValue(true);
		const confirmedResult = jest
			.spyOn(service, 'activeStepResult')
			.mockReturnValue({ confirmation: true });
		service.submitForApproval().subscribe({ error: error => (submitError = error) });
		validStep.mockRestore();
		confirmedResult.mockRestore();
		expect(submitError.message).toBe('Cannot submit an incomplete or unconfirmed request.');
		component.onWizardSubmit();
		http.expectNone(`${SC_API_URL}requests/REQ%207/submit`);

		const completedRequest = Object.assign(new SiteCreationRequest(), request, {
			wizardSteps: new Map(request.wizardSteps),
		});
		completedRequest.wizardSteps.set(
			WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS,
			WizardStepStatus.COMPLETED,
		);
		service.siteCreationRequest.set(completedRequest);
		component.onWizardSubmit();
		component.onWizardSubmit();
		const submit = http.expectOne(`${SC_API_URL}requests/REQ%207/submit`);
		expect(submit.request.method).toBe('POST');
		expect(submit.request.body).toEqual({ confirmation: true });
		expect(component.isSubmitting()).toBe(true);
		fixture.detectChanges();
		expect(
			fixture.debugElement.query(By.css('av-button[label="Submit for Approval"]')).componentInstance.disabled(),
		).toBe(true);
		expect(navigate).not.toHaveBeenCalled();
		expect(closeModal).not.toHaveBeenCalled();
		submit.flush({ message: 'Approval failed.' }, { status: 400, statusText: 'Bad Request' });
		expect(component.isSubmitting()).toBe(false);
		expect(component.saveError()).toBe('Approval failed.');
		expect(navigate).not.toHaveBeenCalled();
		expect(closeModal).not.toHaveBeenCalled();

		component.onWizardSubmit();
		const retry = http.expectOne(`${SC_API_URL}requests/REQ%207/submit`);
		expect(retry.request.body).toEqual({ confirmation: true });
		expect(component.saveError()).toBeNull();
		retry.flush({ requestCode: 'REQ 7', summarySubmitApproval: { confirmation: true } });
		expect(closeModal).toHaveBeenCalledTimes(1);
		expect(navigate).not.toHaveBeenCalled();
		expect(component.isSubmitting()).toBe(false);
		http.verify();
	}));

	it.each([
		{ status: WizardStepStatus.COMPLETED, enrichment: null, description: 'completed' },
		{ status: WizardStepStatus.SKIPPED, enrichment: null, description: 'skipped without saved enrichment' },
		{
			status: WizardStepStatus.SKIPPED,
			enrichment: { operationsGrouping: 'Backend group' },
			description: 'skipped with only a prepopulated operations grouping',
		},
	])(
		'opens the backend current Summary step after enrichment is $description',
		fakeAsync(({ status, enrichment }) => {
			fixture.destroy();
			jest.spyOn(TestBed.inject(ActivatedRoute).snapshot.paramMap, 'get').mockReturnValue('REQ-7');
			fixture = TestBed.createComponent(SiteCreationEditComponent);
			component = fixture.componentInstance;
			const http = TestBed.inject(HttpTestingController);
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
			jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.ENRICHMENT);
			http.expectOne(`${SC_API_URL}requests/REQ-7`).flush({
				requestCode: 'REQ-7',
				wizardSteps: [
					{ label: 'Company Selection', status: 'COMPLETED' },
					{ label: 'Enrichment', status: 'CURRENT' },
				],
				enrichment,
			});
			fixture.detectChanges();
			tick();
			navigate.mockClear();

			const result: EnrichmentStepResult = {
				localSellingCurrency: null,
				numberOfPosDeployed: 3,
				totalContractualSpace: null,
				posTechnology: null,
				posTechnologyType: null,
				is24HoursValue: 'No',
				gpsLatitude: null,
				gpsLongitude: null,
				locationBrand: null,
				avoltaRetailBrand: null,
				avoltaFbBrand: null,
				externalRetailMonobrand: null,
				externalFbMonobrand: null,
				externalRetailMultibrands: null,
				externalFbMultibrands: null,
				serviceFormat: null,
				kitchenConcept: null,
				isMainShopWalkthrough: false,
			};
			const isSkipped = status === WizardStepStatus.SKIPPED;
			service.registerActiveStep({
				isValid: signal(true),
				result: signal(result),
				isUntouched: () => isSkipped,
			});
			expect(component.nextButtonLabel()).toBe(isSkipped ? 'Skip' : 'Next');

			component.onWizardNext();
			tick(180);
			const save = http.expectOne(`${SC_API_URL}requests/REQ-7/enrichment`);
			expect(save.request.method).toBe('POST');
			expect(save.request.body).toEqual(isSkipped ? {} : result);
			expect(navigate).not.toHaveBeenCalled();
			save.flush({ requestCode: 'REQ-7' });
			expect(navigate).not.toHaveBeenCalled();
			http.expectOne(`${SC_API_URL}requests/REQ-7`).flush({
				requestCode: 'REQ-7',
				wizardSteps: [
					{
						stepKey: 'WIZARD_STEP_1',
						label: 'Company Selection',
						sequenceNo: 1,
						status: 'COMPLETED',
					},
					{ stepKey: 'WIZARD_STEP_6', label: 'Enrichment', sequenceNo: 6, status },
					{
						stepKey: 'WIZARD_STEP_7',
						label: 'Summary and Submit',
						sequenceNo: 7,
						status: 'CURRENT',
					},
				],
				enrichment: isSkipped ? null : result,
			});
			fixture.detectChanges();
			tick();

			expect(service.savedEnrichment()).toEqual(isSkipped ? null : result);
			expect(component.wizardSteps()[SiteCreationWizardStepIndex.SUMMARY]).toMatchObject({
				label: 'Summary and Submit',
				stepStatus: WizardStepStatus.CURRENT,
				tag: { label: 'In Progress', severity: 'in-progress' },
			});
			expect(navigate).toHaveBeenCalledTimes(1);
			expect(navigate).toHaveBeenCalledWith(['summary'], {
				relativeTo: TestBed.inject(ActivatedRoute),
				replaceUrl: false,
			});
			expect(component.draftSaveSucceeded()).toBe(false);
			http.verify();
		}),
	);

	it('clears and removes the draft save error when the alert is dismissed', () => {
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		component.isLoading.set(false);
		component.saveError.set('Draft could not be saved.');
		fixture.detectChanges();

		const alert = fixture.debugElement.query(By.css('av-alert[severity="negative"]'));
		expect(alert.componentInstance.closable()).toBe(true);
		alert.triggerEventHandler('dismissed');
		fixture.detectChanges();

		expect(component.saveError()).toBeNull();
		expect(fixture.debugElement.query(By.css('av-alert[severity="negative"]'))).toBeNull();
	});

	it.each([
		['save', 'Please correct the draft.', 'Please correct the draft.'],
		['reload', undefined, 'Unable to save draft. Please try again.'],
	])(
		'displays a %s error and keeps the draft button and form available for a successful retry',
		fakeAsync((failingPhase, message, expectedMessage) => {
			fixture.destroy();
			fixture = TestBed.createComponent(SiteCreationEditComponent);
			component = fixture.componentInstance;
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			service.siteCreationRequest.set(new SiteCreationRequest());
			jest.spyOn(component, 'isFirstStep').mockReturnValue(false);
			const draft = { localName: 'Unsaved edits' };
			const getDraftResult = () => draft;
			service.registerActiveStep({
				isValid: signal(false),
				result: signal(null),
				getDraftResult,
			});
			const failure = throwError(() => new HttpErrorResponse({
				status: 400,
				error: { message },
			}));
			const save = jest.spyOn(service, 'saveDraftSiteCreationRequest')
				.mockReturnValue(failingPhase === 'save' ? failure : of('REQ-1'));
			const load = jest.spyOn(service, 'loadSiteCreationRequestData').mockReturnValue(failure);
			fixture.detectChanges();
			tick();

			component.saveDraft();
			tick(180);
			fixture.detectChanges();

			const button = fixture.debugElement.query(By.css('av-button[label="Save as Draft"]'));
			expect(button).not.toBeNull();
			expect(button.componentInstance.disabled()).toBe(false);
			expect(component.isSavingDraft()).toBe(false);
			expect(component.isReloadingDraft()).toBe(false);
			expect(component.saveError()).toBe(expectedMessage);
			expect(fixture.debugElement.query(By.css('av-alert[severity="negative"]')).nativeElement.textContent)
				.toContain(expectedMessage);
			expect(service.supportsActiveStepDraft()).toBe(true);
			expect(getDraftResult()).toBe(draft);

			save.mockReturnValue(of('REQ-1'));
			load.mockReturnValue(of(new SiteCreationRequest()));
			button.triggerEventHandler('click');
			tick(180);
			tick(250);
			fixture.detectChanges();
			expect(save).toHaveBeenCalledTimes(2);
			expect(component.saveError()).toBeNull();
			expect(fixture.debugElement.query(By.css('av-alert[severity="negative"]'))).toBeNull();
			expect(component.draftSaveSucceeded()).toBe(true);
		}),
	);

	it('does not advance when the step becomes invalid during the debounce', fakeAsync(() => {
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		const isValid = signal(true);
		service.registerActiveStep({ isValid, result: signal(null) });
		const save = jest.spyOn(service, 'saveSiteCreationRequest');

		component.onWizardNext();
		tick(100);
		isValid.set(false);
		tick(80);

		expect(save).not.toHaveBeenCalled();
	}));

	it('keeps Save as Draft visible but disabled while lookups load', () => {
		fixture.destroy();
		fixture = TestBed.createComponent(SiteCreationEditComponent);
		component = fixture.componentInstance;
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		const isReadyForDraft = signal(false);
		jest.spyOn(component, 'canSaveDraft').mockReturnValue(true);
		service.registerActiveStep({
			isValid: signal(false),
			result: signal(null),
			isReadyForDraft,
			getDraftResult: () => ({}),
		});
		fixture.detectChanges();

		const button = fixture.debugElement.query(By.css('av-button[label="Save as Draft"]'));
		expect(button).not.toBeNull();
		expect(button.nativeElement.querySelector('button').disabled).toBe(true);
		isReadyForDraft.set(true);
		fixture.detectChanges();
		expect(button.nativeElement.querySelector('button').disabled).toBe(false);
	});

	it('does not save when lookup readiness changes during the debounce', fakeAsync(() => {
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		const isReadyForDraft = signal(true);
		service.registerActiveStep({
			isValid: signal(false),
			result: signal(null),
			isReadyForDraft,
			getDraftResult: () => ({}),
		});
		const save = jest.spyOn(service, 'saveDraftSiteCreationRequest');
		component.saveDraft();
		tick(100);
		isReadyForDraft.set(false);
		tick(80);

		expect(save).not.toHaveBeenCalled();
	}));

	it.each(['draft', 'next'] as const)(
		'blocks dismissal continuously from a queued %s save until persistence settles',
		fakeAsync(action => {
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			service.siteCreationRequest.set(new SiteCreationRequest());
			service.registerActiveStep({
				isValid: signal(true),
				result: signal({}),
				getDraftResult: () => ({}),
			});
			fixture.detectChanges();
			const persistence = new Subject<string>();
			const save = jest.spyOn(service, action === 'draft'
				? 'saveDraftSiteCreationRequest' : 'saveSiteCreationRequest')
				.mockReturnValue(persistence);

			if (action === 'draft') {
				component.saveDraft();
			} else {
				component.onWizardNext();
			}
			expect(service.isSaveQueued()).toBe(true);
			component.cancelEditing();
			expect(closeModal).not.toHaveBeenCalled();
			tick(180);
			expect(save).toHaveBeenCalledTimes(1);
			expect(service.isSaveQueued()).toBe(false);
			expect(service.canClose()).toBe(false);
			component.cancelEditing();
			expect(closeModal).not.toHaveBeenCalled();

			persistence.complete();
			expect(service.canClose()).toBe(true);
			component.cancelEditing();
			expect(closeModal).toHaveBeenCalledTimes(1);
		}),
	);

	it.each(['deactivate', 'destroy'] as const)(
		'cancels a pending save when the wizard step is removed via %s',
		fakeAsync(action => {
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			service.siteCreationRequest.set(new SiteCreationRequest());
			fixture.detectChanges();
			const saveDraft = jest.spyOn(service, 'saveDraftSiteCreationRequest');

			component.saveDraft();
			expect(service.canClose()).toBe(false);
			tick(100);
			if (action === 'deactivate') {
				component.onStepDeactivated();
			} else {
				fixture.destroy();
			}
			expect(service.canClose()).toBe(true);
			tick(180);

			expect(saveDraft).not.toHaveBeenCalled();
		}),
	);

	it('uses only the latest action when Draft is followed immediately by Next', fakeAsync(() => {
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();
		service.registerActiveStep({ isValid: signal(true), result: signal(null) });
		const save = jest.spyOn(service, 'saveSiteCreationRequest').mockReturnValue(of('REQ-1'));
		const saveDraft = jest.spyOn(service, 'saveDraftSiteCreationRequest');
		jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

		component.saveDraft();
		tick(100);
		component.onWizardNext();
		tick(100);
		component.onWizardNext();
		tick(179);
		expect(save).not.toHaveBeenCalled();
		tick(1);

		expect(saveDraft).not.toHaveBeenCalled();
		expect(save).toHaveBeenCalledTimes(1);
	}));

	it('saves the completed company selection as mapped DTOs only when its derived company fields are complete', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		const selection: CompanySelectionStepResult = {
			company: {
				id: 'company-1',
				code: 'CH01',
				name: 'Swiss Retail',
				group: 'Dufry',
				cfinCode: 'CF01',
				region: { id: 1, code: 'EUR', name: 'Europe' },
				subregion: { id: 11, code: 'CE', name: 'Central Europe' },
				country: { id: 101, code: 'CH', name: 'Switzerland' },
				cluster: { id: 21, code: 'ALP', name: 'Alpine' },
				businessUnit: { id: 31, code: 'RET', name: 'Retail' },
			},
			country: { id: 101, name: 'Switzerland', code: 'CH', codeIso: 'CHE', codeAlternative: 'CHE' },
			operation: { id: 41, name: 'Zurich Airport' },
			branch: { id: 51, name: 'Zurich Branch' },
			backOffice: { id: 61, name: 'Basel Back-Office' },
		};
		service.loadSiteCreationRequestData('REQ-1').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush({
			requestCode: 'REQ-1',
			wizardSteps: [],
		});
		const stepRef = createComponent(SiteCreationWizardCompanySelectionComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		step.onConfirmedCompanyChange(selection.company);
		stepRef.changeDetectorRef.detectChanges();
		TestBed.flushEffects();

		http.expectOne(request => request.url.endsWith('/cluster-company-countries')).flush([
			selection.country,
		]);
		TestBed.flushEffects();
		stepRef.changeDetectorRef.detectChanges();
		http.expectOne(request => request.url.endsWith('/location-operations-by-country')).flush([
			selection.operation,
		]);
		http.expectOne(request => request.url.endsWith('/branch-location')).flush([selection.branch]);
		TestBed.flushEffects();
		stepRef.changeDetectorRef.detectChanges();
		http.expectOne(request => request.url.endsWith('/location-back-office')).flush([
			selection.backOffice,
		]);
		TestBed.flushEffects();
		stepRef.changeDetectorRef.detectChanges();

		expect(component.activeIndex()).toBe(SiteCreationWizardStepIndex.COMPANY_SELECTION);
		expect(step.selectionForm.valid).toBe(true);
		expect(component.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(selection);
		expect(component.canSaveDraft()).toBe(false);

		step.confirmedCompany.set({
			...selection.company,
			region: { ...selection.company.region, name: '' },
		});
		expect(step.selectionForm.valid).toBe(true);
		expect(component.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
		component.onWizardNext();
		tick(180);
		http.expectNone(request => request.method === 'POST');

		step.confirmedCompany.set(selection.company);
		component.onWizardNext();
		tick(180);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-1/company-selection`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual(selection);
		save.flush({ requestCode: 'REQ-1' });
		expect(navigate).toHaveBeenCalledWith(
			['/locations/site-creation/overview/edit', 'REQ-1', 'location-classification'],
			{ replaceUrl: true },
		);
		http.verify();
	}));

	it('saves the completed location identity from Next and reloads the request', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.LOCATION_IDENTITY);
		const savedRequest = { requestCode: 'REQ-1', wizardSteps: [] };
		service.loadSiteCreationRequestData('REQ-1').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush(savedRequest);

		const stepRef = createComponent(SiteCreationWizardLocationIdentityComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		fixture.detectChanges();
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		step.identityForm.setValue({ localName: 'Zurich Store', erpsDestination: 'SAP' });

		expect(component.isActiveStepValid()).toBe(true);
		component.onWizardNext();
		tick(179);
		http.expectNone(request => request.method === 'POST');
		step.identityForm.controls.localName.setValue('Updated Zurich Store');
		tick(1);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-1/location-identity`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual({ localName: 'Updated Zurich Store', erpsDestination: 'SAP' });
		save.flush({ requestCode: 'REQ-1' });
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush(savedRequest);
		http.verify();
	}));

	it('saves an incomplete location identity as a draft and refreshes the request', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.LOCATION_IDENTITY);
		const savedRequest = { requestCode: 'REQ-2', wizardSteps: [] };
		service.loadSiteCreationRequestData('REQ-2').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-2`).flush(savedRequest);
		fixture.detectChanges();

		const stepRef = createComponent(SiteCreationWizardLocationIdentityComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		step.identityForm.controls.localName.setValue('Partially entered');

		expect(step.identityForm.invalid).toBe(true);
		component.saveDraft();
		tick(179);
		http.expectNone(request => request.method === 'POST');
		step.identityForm.controls.localName.setValue('Latest partially entered');
		const draft = step.identityForm.getRawValue();
		tick(1);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-2/location-identity/draft`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual(draft);
		save.flush({ requestCode: 'REQ-2' });
		http.expectOne(`${SC_API_URL}requests/REQ-2`).flush(savedRequest);
		tick(250);
		expect(component.draftSaveSucceeded()).toBe(true);
		http.verify();
	}));

	it('saves the current invalid classification form as a draft, including disabled values, then refreshes the request', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		jest.spyOn(component, 'activeIndex').mockReturnValue(
			SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION,
		);
		const savedRequest = { requestCode: 'REQ-1', wizardSteps: [] };
		service.loadSiteCreationRequestData('REQ-1').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush(savedRequest);
		const stepRef = createComponent(SiteCreationWizardLocationClassificationComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		const lookupResponses = {
			'site-types': [SHOP_SITE_TYPE],
			'site-types/level2': [SHOP_SITE_TYPE],
			'business-types': ['Retail'],
			'business-types/level2': [{ id: 11, code: 'Core Retail' }],
			'hybrid-types': [{ id: 1, code: 'No hybrid' }],
			'sales-types': ['Duty Free'],
			channels: [{ id: 21, code: 'Airside', description: 'Airside departures' }],
			'shop-types': [{ id: 31, code: 'Walkthrough' }],
			'taxation-types': ['Bonded'],
			'supply-chain-regions': ['EU'],
			'shop-grades': [{ id: 41, code: 'A' }],
			'profit-center-layers': ['Global-Global'],
			'cost-center-categories': [DEFAULT_COST_CENTER_CATEGORY],
		};
		flushLocationClassificationLookups(http, lookupResponses);
		step.classificationForm.controls.globalName.setValue('Unfinished location');
		step.classificationForm.controls.profitCenterLayer.setValue('Global-Global');
		step.classificationForm.controls.taxationType.setValue(null);
		step.classificationForm.controls.supplyChainRegion.setValue('EU');
		step.classificationForm.controls.supplyChainRegion.disable();
		expect(step.hybridTypeOptions()).toEqual([{ key: 'No hybrid', label: 'No hybrid' }]);
		expect(step.classificationForm.controls.hybridType.value).toBe('No hybrid');
		expect(step.classificationForm.invalid).toBe(true);
		expect(component.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
		expect(service.canSaveActiveStepDraft()).toBe(true);

		component.saveDraft();
		tick(180);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-1/location-classification/draft`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual({
			siteType: SHOP_SITE_TYPE,
			siteType2: SHOP_SITE_TYPE,
			businessType: 'Retail',
			businessTypeLevel2: { id: 11, code: 'Core Retail' },
			salesType: 'Duty Free',
			globalName: 'Unfinished location',
			hybridFlag: false,
			isFranchise: false,
			subcontractorEquity: false,
			profitCenterLayer: 'Global-Global',
			costCenterCategory: DEFAULT_COST_CENTER_CATEGORY,
			referenceSite: null,
			hybridType: 'No hybrid',
			channel: { id: 21, code: 'Airside', description: 'Airside departures' },
			taxationType: 'Bonded',
			shopType: { id: 31, code: 'Walkthrough' },
			supplyChainRegion: 'EU',
			shopGrade: { id: 41, code: 'A' },
		});
		save.flush({ requestCode: 'REQ-1' });
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush(savedRequest);
		tick(250);
		expect(component.draftSaveSucceeded()).toBe(true);
		http.verify();
	}));

	it('saves the completed location classification with its lookup selections mapped to DTOs only when the form is complete', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		jest.spyOn(component, 'activeIndex').mockReturnValue(
			SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION,
		);
		const lookupResponses = {
			'site-types': [SHOP_SITE_TYPE, 'Office'],
			'site-types/level2': [SHOP_SITE_TYPE, KITCHEN_SITE_TYPE],
			'business-types': ['Retail', 'Food & Beverage'],
			'business-types/level2': [
				{ id: 11, code: 'Core Retail', description: 'Core retail' },
				{ id: 12, code: 'Specialty Retail', description: 'Specialty retail' },
			],
			'hybrid-types': [{ id: 1, code: 'No hybrid' }],
			'sales-types': ['Duty Free', 'Duty Paid'],
			channels: [
				{ id: 21, code: 'Airside', description: 'Airside departures' },
				{ id: 22, code: 'Landside', description: 'Landside public area' },
			],
			'taxation-types': ['Bonded', 'Domestic'],
			'shop-types': [
				{ id: 31, code: 'Walkthrough', description: 'Walkthrough shop' },
				{ id: 32, code: 'Boutique', description: 'Boutique shop' },
			],
			'supply-chain-regions': ['EU', 'APAC'],
			'shop-grades': [
				{ id: 41, code: 'A', description: 'Grade A' },
				{ id: 42, code: 'B', description: 'Grade B' },
			],
		};
		const classification: LocationClassificationStepResult = {
			siteType: SHOP_SITE_TYPE,
			siteType2: SHOP_SITE_TYPE,
			businessType: 'Retail',
			businessTypeLevel2: { id: 11, code: 'Core Retail' },
			salesType: 'Duty Free',
			globalName: 'Zurich Airport Main',
			hybridFlag: false,
			isFranchise: false,
			subcontractorEquity: false,
			profitCenterLayer: 'Layer 1',
			costCenterCategory: DEFAULT_COST_CENTER_CATEGORY,
			referenceSite: null,
			hybridType: 'No hybrid',
			channel: { id: 21, code: 'Airside', description: 'Airside departures' },
			taxationType: 'Bonded',
			shopType: { id: 31, code: 'Walkthrough' },
			supplyChainRegion: 'EU',
			shopGrade: { id: 41, code: 'A' },
		};
		const savedRequest = { requestCode: 'REQ-1', wizardSteps: [] };
		service.loadSiteCreationRequestData('REQ-1').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-1`).flush(savedRequest);
		const stepRef = createComponent(SiteCreationWizardLocationClassificationComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		flushLocationClassificationLookups(http, lookupResponses);

		step.classificationForm.patchValue({
			siteType: SHOP_SITE_TYPE,
			businessType: 'Retail',
			globalName: '  Zurich Airport Main  ',
			subcontractorEquity: false,
			profitCenterLayer: 'Layer 1',
			costCenterCategory: DEFAULT_COST_CENTER_CATEGORY,
		});
		flushLocationClassificationLookups(http, lookupResponses);
		step.classificationForm.controls.siteTypeLevel2.setValue(SHOP_SITE_TYPE);
		flushLocationClassificationLookups(http, lookupResponses);
		step.classificationForm.patchValue({
			businessTypeLevel2: 'Core Retail',
			salesType: 'Duty Free',
			channel: 'Airside',
			shopType: 'Walkthrough',
			supplyChainRegion: 'EU',
		});
		flushLocationClassificationLookups(http, lookupResponses);
		step.classificationForm.patchValue({ taxationType: 'Bonded', shopGrade: 'A' });
		flushLocationClassificationLookups(http, lookupResponses);

		expect(step.classificationForm.valid).toBe(true);
		expect(component.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(classification);

		step.classificationForm.controls.globalName.setValue('   ');
		expect(component.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
		component.onWizardNext();
		tick(180);
		http.expectNone(request => request.method === 'POST');

		step.classificationForm.controls.globalName.setValue('Zurich Airport Main');
		component.onWizardNext();
		tick(180);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-1/location-classification`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual(classification);
		save.flush({ requestCode: 'REQ-1' });
		const reload = http.expectOne(`${SC_API_URL}requests/REQ-1`);
		expect(reload.request.method).toBe('GET');
		reload.flush(savedRequest);
		http.verify();
	}));

	it('saves an incomplete physical location as a draft and refreshes the request', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(createRequestWithCompanySelection('REQ-4'));
		jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);

		const stepRef = createComponent(SiteCreationWizardPhysicalLocationComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		flushPhysicalLocationLookups(http, () => stepRef.changeDetectorRef.detectChanges());

		step.physicalLocationForm.patchValue({
			gate: ' G7 ',
			address: ' 1 Airport Way ',
			postCode: ' SW1A 1AA ',
			concourse: 'North',
		});
		step.physicalLocationForm.controls.address.setValue('');
		expect(step.physicalLocationForm.invalid).toBe(true);
		expect(component.isActiveStepValid()).toBe(false);
		expect(service.canSaveActiveStepDraft()).toBe(true);

		component.saveDraft();
		tick(180);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-4/physical-location/draft`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual({
			city: { id: 101, name: 'Zurich' },
			transitLocation: {
				id: 201,
				name: 'Zurich Airport',
				type: { id: 1, name: 'Airport' },
				city: { id: 101, name: 'Zurich' },
			},
			terminal: { id: 401, name: 'T1 - Terminal 1' },
			terminalPassengerType: 'DEPARTURES',
			gate: 'G7',
			address: '',
			postCode: 'SW1A 1AA',
			securityZone: null,
			concourse: 'North',
			schengenStatus: { id: 501, code: 'SCHENGEN' },
		});
		save.flush({ requestCode: 'REQ-4' });
		const refreshedRequest = createRequestWithCompanySelection('REQ-4');
		http.expectOne(`${SC_API_URL}requests/REQ-4`).flush({
			...refreshedRequest,
			wizardSteps: [],
		});
		tick(250);
		expect(component.draftSaveSucceeded()).toBe(true);
		expect(service.savedCompanySelection()).toEqual(refreshedRequest.companySelection);
		expect(closeModal).not.toHaveBeenCalled();
		http.verify();
	}));

	it('saves the completed physical location from Next and reloads the request', fakeAsync(() => {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(createRequestWithCompanySelection('REQ-5'));
		jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);

		const stepRef = createComponent(SiteCreationWizardPhysicalLocationComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		const step = stepRef.instance;
		stepRef.changeDetectorRef.detectChanges();
		flushPhysicalLocationLookups(http, () => stepRef.changeDetectorRef.detectChanges());

		step.physicalLocationForm.patchValue({
			gate: 'G7',
			address: ' 1 Airport Way ',
			postCode: ' SW1A 1AA ',
			concourse: 'North',
		});
		const result: PhysicalLocationStepResult = {
			city: { id: 101, name: 'Zurich' },
			transitLocation: {
				id: 201,
				name: 'Zurich Airport',
				type: { id: 1, name: 'Airport' },
				city: { id: 101, name: 'Zurich' },
			},
			terminal: { id: 401, name: 'T1 - Terminal 1' },
			terminalPassengerType: 'DEPARTURES',
			gate: 'G7',
			address: '1 Airport Way',
			postCode: 'SW1A 1AA',
			securityZone: null,
			concourse: 'North',
			schengenStatus: { id: 501, code: 'SCHENGEN' },
		};
		expect(step.physicalLocationForm.valid).toBe(true);
		expect(component.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(result);

		component.onWizardNext();
		tick(180);

		const save = http.expectOne(`${SC_API_URL}requests/REQ-5/physical-location`);
		expect(save.request.method).toBe('POST');
		expect(save.request.body).toEqual(result);
		save.flush({ requestCode: 'REQ-5' });
		const reload = http.expectOne(`${SC_API_URL}requests/REQ-5`);
		expect(reload.request.method).toBe('GET');
		reload.flush({
			requestCode: 'REQ-5',
			wizardSteps: [],
			companySelection: service.savedCompanySelection(),
			locationClassification: service.savedLocationClassification(),
		});
		http.verify();
	}));

	it.each(['draft', 'next'] as const)(
		'saves enrichment DTOs through %s and reloads the request',
		fakeAsync(action => {
			const http = TestBed.inject(HttpTestingController);
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			service.siteCreationRequest.set(createRequestWithCompanySelection('REQ-7'));
			jest.spyOn(component, 'activeIndex').mockReturnValue(SiteCreationWizardStepIndex.ENRICHMENT);
			const stepRef = createComponent(SiteCreationWizardEnrichmentComponent, {
				environmentInjector: TestBed.inject(EnvironmentInjector),
				elementInjector: fixture.debugElement.injector,
			});
			fixture.componentRef.onDestroy(() => stepRef.destroy());
			const step = stepRef.instance;
			const currency = { id: 1, code: 'CHF', description: 'Swiss Franc' };
			const brand = { id: 2, code: '<Airport> Duty Free' };
			stepRef.changeDetectorRef.detectChanges();
			TestBed.flushEffects();
			http.expectOne(`${LOCATION_API_URL}/location-currencies`).flush([currency]);
			http.expectOne(request => request.url === `${LOOKUP_API_URL}/pos-techs`).flush([]);
			http.expectOne(request => request.url === `${LOOKUP_API_URL}/pos-tech-types`).flush([]);
			const shopBrands = http.expectOne(request => request.url === `${LOOKUP_API_URL}/shop-brands`);
			expect(shopBrands.request.params.get('locationType')).toBe(SHOP_SITE_TYPE);
			expect(shopBrands.request.params.get('businessType')).toBe('Retail');
			shopBrands.flush([]);
			stepRef.changeDetectorRef.detectChanges();
			TestBed.flushEffects();

			step.enrichmentForm.controls.locationBrand.setValue(LOCATION_BRANDS.AVOLTA_BRAND);
			stepRef.changeDetectorRef.detectChanges();
			TestBed.flushEffects();
			http.expectOne(request => request.url === `${LOOKUP_API_URL}/dufry-brands`).flush([brand]);
			step.enrichmentForm.patchValue({
				avoltaRetailBrand: brand.code,
				numberOfPosDeployed: 3,
				gpsLatitude: action === 'draft' ? 91 : 45,
			});
			step.enrichmentForm.markAsDirty();
			stepRef.changeDetectorRef.detectChanges();
			TestBed.flushEffects();
			expect(component.isActiveStepValid()).toBe(action === 'next');
			expect(service.canSaveActiveStepDraft()).toBe(true);

			const expected: EnrichmentStepResult = {
				localSellingCurrency: currency,
				numberOfPosDeployed: 3,
				totalContractualSpace: null,
				contractCode: null,
				contractDescription: null,
				landlordCode: null,
				landlordDescription: null,
				posTechnology: null,
				posTechnologyType: null,
				is24HoursValue: 'No',
				locationWorkingDays: [],
				gpsLatitude: action === 'draft' ? 91 : 45,
				gpsLongitude: null,
				locationBrand: LOCATION_BRANDS.AVOLTA_BRAND,
				avoltaRetailBrand: brand,
				avoltaFbBrand: null,
				externalRetailMonobrand: null,
				externalFbMonobrand: null,
				externalRetailMultibrands: null,
				externalFbMultibrands: null,
				serviceFormat: null,
				kitchenConcept: null,
				isMainShopWalkthrough: false,
				operationsGrouping: null,
			};
			if (action === 'draft') {
				component.saveDraft();
			} else {
				component.onWizardNext();
			}
			tick(180);
			const save = http.expectOne(
				`${SC_API_URL}requests/REQ-7/enrichment${action === 'draft' ? '/draft' : ''}`,
			);
			expect(save.request.method).toBe('POST');
			expect(save.request.body).toEqual(expected);
			save.flush({ requestCode: 'REQ-7' });
			http.expectOne(`${SC_API_URL}requests/REQ-7`).flush({
				requestCode: 'REQ-7',
				wizardSteps: [],
				enrichment: expected,
			});
			tick(250);
			expect(service.savedEnrichment()).toEqual(expected);
			expect(component.draftSaveSucceeded()).toBe(action === 'draft');
			http.verify();
		}),
	);

	function createOperationalScheduleStep(): SiteCreationWizardOperationalScheduleDetailsComponent {
		const http = TestBed.inject(HttpTestingController);
		const service = fixture.debugElement.injector.get(SiteCreationEditService);
		service.siteCreationRequest.set(createRequestWithCompanySelection('REQ-6'));
		jest.spyOn(component, 'activeIndex').mockReturnValue(
			SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS,
		);
		const stepRef = createComponent(SiteCreationWizardOperationalScheduleDetailsComponent, {
			environmentInjector: TestBed.inject(EnvironmentInjector),
			elementInjector: fixture.debugElement.injector,
		});
		fixture.componentRef.onDestroy(() => stepRef.destroy());
		stepRef.changeDetectorRef.detectChanges();
		http.expectOne(`${LOCATION_API_URL}/location-currencies`).flush([
			{ id: 1, code: 'CHF', description: 'Swiss Franc' },
		]);
		http.expectOne(SC_API_LOCATION_STATUS_OPTIONS_URL).flush([
			{ id: 2, code: OPENED_SHOP_STATUS_CODE, description: 'Open' },
			{ id: 3, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' },
		]);
		http.expectOne(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL).flush([
			{ code: 'ACTIVE', description: 'Active' },
			{ code: 'INACTIVE', description: 'Inactive' },
		]);
		TestBed.flushEffects();
		stepRef.changeDetectorRef.detectChanges();
		return stepRef.instance;
	}

	it.each([OPENED_SHOP_STATUS_CODE])(
		'saves incomplete operational and schedule details as a draft for %s and refreshes the request',
		fakeAsync(status => {
			const http = TestBed.inject(HttpTestingController);
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			const step = createOperationalScheduleStep();
			tick(250);
			step.operationalDetailsForm.patchValue({
				pex: 'NO',
				locationStatus: status,
			});
			const dateControl = status === OPENED_SHOP_STATUS_CODE ? 'openingDate' : 'projectedOpeningDate';
			step.operationalDetailsForm.controls[dateControl].setValue(dayjs.utc('2026-11-04'));

			expect(step.operationalDetailsForm.invalid).toBe(true);
			expect(component.isActiveStepValid()).toBe(false);
			expect(service.activeStepResult()).toBeNull();
			expect(service.canSaveActiveStepDraft()).toBe(true);

			component.saveDraft();
			tick(179);
			http.expectNone(request => request.method === 'POST');
			step.operationalDetailsForm.controls[dateControl].setValue(dayjs.utc('2026-11-05'));
			tick(1);

			const save = http.expectOne(`${SC_API_URL}requests/REQ-6/operational-schedule-details/draft`);
			expect(save.request.method).toBe('POST');
			expect(save.request.body).toEqual({
				reportingCurrency: { id: 1, code: 'CHF', description: 'Swiss Franc' },
				totalOperationalSpace: null,
				pex: false,
				locationStatus:
					status === OPENED_SHOP_STATUS_CODE
						? { id: 2, code: status, description: 'Open' }
						: { id: 3, code: status, description: 'Planned' },
				openingDate: status === OPENED_SHOP_STATUS_CODE ? '2026-11-05' : null,
				projectedOpeningDate: status === PLANNED_SHOP_STATUS_CODE ? '2026-11-05' : null,
				reportingActiveStatus: 'ACTIVE',
			});
			save.flush({ requestCode: 'REQ-6' });
			http.expectOne(`${SC_API_URL}requests/REQ-6`).flush({
				requestCode: 'REQ-6',
				wizardSteps: [],
				companySelection: service.savedCompanySelection(),
			});
			tick(250);
			expect(component.draftSaveSucceeded()).toBe(true);
			http.verify();
		}),
	);

	it.each([PLANNED_SHOP_STATUS_CODE])(
		'saves completed operational and schedule details for %s only with its required date and reloads the request',
		fakeAsync(status => {
			const http = TestBed.inject(HttpTestingController);
			const service = fixture.debugElement.injector.get(SiteCreationEditService);
			const step = createOperationalScheduleStep();
			tick(250);
			step.operationalDetailsForm.patchValue({
				totalOperationalSpace: 80,
				pex: 'YES',
				locationStatus: status,
				reportingActiveStatus: 'INACTIVE',
			});

			expect(step.operationalDetailsForm.invalid).toBe(true);
			expect(component.isActiveStepValid()).toBe(false);
			expect(service.activeStepResult()).toBeNull();
			component.onWizardNext();
			tick(180);
			http.expectNone(request => request.method === 'POST');

			const dateControl = status === OPENED_SHOP_STATUS_CODE ? 'openingDate' : 'projectedOpeningDate';
			const selectedDate = dayjs.utc(dayjs().add(1, 'day').format('YYYY-MM-DD'));
			step.operationalDetailsForm.controls[dateControl].setValue(selectedDate);
			expect(step.operationalDetailsForm.valid).toBe(true);
			expect(component.isActiveStepValid()).toBe(true);
			component.onWizardNext();
			tick(179);
			http.expectNone(request => request.method === 'POST');
			step.operationalDetailsForm.controls.totalOperationalSpace.setValue(95);
			tick(1);

			const result: OperationalScheduleDetailsStepResult = {
				reportingCurrency: { id: 1, code: 'CHF', description: 'Swiss Franc' },
				totalOperationalSpace: 95,
				pex: true,
				locationStatus:
					status === OPENED_SHOP_STATUS_CODE
						? { id: 2, code: status, description: 'Open' }
						: { id: 3, code: status, description: 'Planned' },
				openingDate: status === OPENED_SHOP_STATUS_CODE ? selectedDate.format('YYYY-MM-DD') : null,
				projectedOpeningDate:
					status === PLANNED_SHOP_STATUS_CODE ? selectedDate.format('YYYY-MM-DD') : null,
				reportingActiveStatus: 'INACTIVE',
			};
			const save = http.expectOne(`${SC_API_URL}requests/REQ-6/operational-schedule-details`);
			expect(save.request.method).toBe('POST');
			expect(save.request.body).toEqual(result);
			save.flush({ requestCode: 'REQ-6' });
			const reload = http.expectOne(`${SC_API_URL}requests/REQ-6`);
			expect(reload.request.method).toBe('GET');
			reload.flush({
				requestCode: 'REQ-6',
				wizardSteps: [],
				companySelection: service.savedCompanySelection(),
				operationalScheduleDetails: result,
			});
			expect(service.savedOperationalScheduleDetails()).toEqual(result);
			expect(component.draftSaveSucceeded()).toBe(false);
			http.verify();
		}),
	);

	it('should navigate to the selected wizard step', () => {
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		fixture.debugElement.injector.get(SiteCreationEditService)
			.siteCreationRequest.set(new SiteCreationRequest());
		fixture.detectChanges();

		component.onStepChange(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);

		expect(navigate).toHaveBeenCalledTimes(1);
		expect(navigate).toHaveBeenCalledWith(['physical-location'], {
			relativeTo: TestBed.inject(ActivatedRoute),
			replaceUrl: false,
		});
	});
});
