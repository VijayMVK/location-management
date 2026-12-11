import { OverlayContainer } from '@angular/cdk/overlay';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DestroyRef } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AvlAnimationMotionSpeedNormal } from '@avolta-ag/ca-global-design-tokens';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { ModalRef, ModalSlots } from '@avolta-ag/ng-library/components/modal';
import { SC_API_URL } from '../../services/site-creation.service';
import { SiteCreationWizardStepIndex } from './constants';
import { SITE_CREATION_WIZARD_STEP_ROUTES } from './wizard-step-routes';
import { SiteCreationEditComponent } from './site-creation-edit.component';
import { SiteCreationEditService } from './site-creation-edit.service';
import { SiteCreationWizardLocationIdentityComponent } from './step-components/site-creation-wizard-location-identity/site-creation-wizard-location-identity.component';

describe('Site creation draft outlet refresh', () => {
	let harness: RouterTestingHarness;
	let http: HttpTestingController;
	let shell: SiteCreationEditComponent;
	let closeModal: jest.Mock;

	beforeEach(async () => {
		closeModal = jest.fn();
		await TestBed.configureTestingModule({
			imports: [SiteCreationEditComponent],
			providers: [
				provideRouter([
					{
						path: 'blocked',
						component: SiteCreationEditComponent,
						canActivate: [() => false],
					},
					{
						path: 'locations/site-creation/overview/edit/:id',
						component: SiteCreationEditComponent,
						providers: [SiteCreationEditService],
						children: SITE_CREATION_WIZARD_STEP_ROUTES,
					},
				]),
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{ provide: ModalRef, useValue: { close: closeModal } },
				{ provide: ModalSlots, useValue: new ModalSlots() },
			],
		}).compileComponents();
		http = TestBed.inject(HttpTestingController);
		harness = await RouterTestingHarness.create();
	});

	afterEach(() => http.verify());

	function confirmationDialog(): HTMLElement | null {
		return TestBed.inject(OverlayContainer).getContainerElement().querySelector('av-modal');
	}

	function openStep(): SiteCreationWizardLocationIdentityComponent {
		harness.navigateByUrl('/locations/site-creation/overview/edit/REQ-2/location-identity', SiteCreationEditComponent).then(component => {
			shell = component;
		});
		tick();
		http.expectOne(`${SC_API_URL}requests/REQ-2`).flush({
			requestCode: 'REQ-2',
			wizardSteps: [{ label: 'Location Identity', status: 'CURRENT' }],
			locationIdentity: { localName: 'Original name', erpsDestination: 'SAP' },
		});
		harness.detectChanges();
		tick();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		harness.detectChanges();
		return harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent))
			.componentInstance;
	}

	it.each([
		{ choice: 'Yes, continue editing', closesEditor: false },
		{ choice: 'No, close editor', closesEditor: true },
	])('reloads the form and handles the draft confirmation choice "$choice"', ({ choice, closesEditor }) => fakeAsync(() => {
		const original = openStep();
		const oldElement = harness.routeDebugElement.query(
			By.directive(SiteCreationWizardLocationIdentityComponent),
		);
		const destroyed = jest.fn();
		const router = TestBed.inject(Router);
		const navigate = jest.spyOn(router, 'navigate');
		const service = harness.routeDebugElement.injector.get(SiteCreationEditService);
		oldElement.injector.get(DestroyRef).onDestroy(destroyed);
		original.identityForm.controls.localName.setValue('Draft name');
		original.identityForm.markAsDirty();

		shell.saveDraft();
		tick(180);
		const save = http.expectOne(`${SC_API_URL}requests/REQ-2/location-identity/draft`);
		expect(save.request.body.localName).toBe('Draft name');
		expect(destroyed).not.toHaveBeenCalled();
		expect(shell.draftSaveSucceeded()).toBe(false);
		expect(
			harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent)),
		).toBe(oldElement);
		expect(shell.isSavingDraft()).toBe(true);
		expect(service.supportsActiveStepDraft()).toBe(true);
		expect(
			harness.routeNativeElement.querySelector('av-loader[loadingLabel="Reloading Draft..."]'),
		).toBeNull();
		save.flush({ requestCode: 'REQ-2' });
		harness.detectChanges();
		expect(shell.isSavingDraft()).toBe(true);
		expect(
			harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent)),
		).toBe(oldElement);

		http.expectOne(`${SC_API_URL}requests/REQ-2`).flush({
			requestCode: 'REQ-2',
			// A draft refresh must not follow another backend CURRENT step.
			wizardSteps: [{ label: 'Operational and Schedule Details', status: 'CURRENT' }],
			locationIdentity: { localName: 'Saved draft name', erpsDestination: 'SAP' },
		});
		expect(destroyed).toHaveBeenCalledTimes(1);
		expect(
			harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent)),
		).toBeNull();
		expect(service.supportsActiveStepDraft()).toBe(false);
		expect(shell.isSavingDraft()).toBe(true);
		harness.detectChanges();
		expect(
			harness.routeNativeElement.querySelector('av-loader[loadingLabel="Reloading Draft..."]'),
		).not.toBeNull();
		tick(249);
		expect(shell.isSavingDraft()).toBe(true);
		expect(shell.draftSaveSucceeded()).toBe(false);
		expect(confirmationDialog()).toBeNull();
		tick(1);
		harness.detectChanges();
		expect(shell.isSavingDraft()).toBe(false);
		expect(
			harness.routeNativeElement.querySelector('av-loader[loadingLabel="Reloading Draft..."]'),
		).toBeNull();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		harness.detectChanges();
		const replacement: SiteCreationWizardLocationIdentityComponent = harness.routeDebugElement.query(
			By.directive(SiteCreationWizardLocationIdentityComponent),
		).componentInstance;
		expect(replacement).not.toBe(original);
		expect(replacement.identityForm.controls.localName.value).toBe('Saved draft name');
		expect(replacement.identityForm.pristine).toBe(true);
		expect(service.supportsActiveStepDraft()).toBe(true);
		expect(router.url).toBe('/locations/site-creation/overview/edit/REQ-2/location-identity');
		expect(navigate).not.toHaveBeenCalled();
		expect(
			harness.routeNativeElement.querySelector('av-alert[severity="positive"]').textContent,
		).toContain('Draft saved successfully.');
		expect(
			harness.routeNativeElement.querySelector('output av-alert[severity="positive"]'),
		).not.toBeNull();
		const dialog = confirmationDialog();
		expect(dialog.textContent).toContain('Draft saved successfully');
		expect(dialog.textContent).toContain('Do you want to continue editing this request?');
		tick(5000);
		expect(closeModal).not.toHaveBeenCalled();
		const button = Array.from(dialog.querySelectorAll('button')).find(
			button => button.textContent.trim() === choice,
		);
		expect(button).toBeDefined();
		button.click();
		harness.detectChanges();

		expect(dialog.getAttribute('aria-hidden')).toBe('true');
		expect(closeModal).not.toHaveBeenCalled();
		// JSDOM does not play CSS animations, so allow the modal's exit fallback to run.
		tick(AvlAnimationMotionSpeedNormal);
		harness.detectChanges();

		expect(confirmationDialog()).toBeNull();
		expect(shell.draftSaveSucceeded()).toBe(false);
		expect(closeModal).toHaveBeenCalledTimes(closesEditor ? 1 : 0);
		if (!closesEditor) {
			expect(harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent))
				.componentInstance).toBe(replacement);
		}
	})());

	it('blocks repeated saves and step changes while saving and refreshing', fakeAsync(() => {
		openStep();
		const navigate = jest.spyOn(TestBed.inject(Router), 'navigate');
		shell.saveDraft();
		tick(180);
		const save = http.expectOne(`${SC_API_URL}requests/REQ-2/location-identity/draft`);
		expect(shell.isSavingDraft()).toBe(true);

		shell.saveDraft();
		shell.onWizardNext();
		shell.onBack();
		shell.onStepChange(SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION);
		tick(180);
		http.expectNone(request => request.method === 'POST');
		expect(navigate).not.toHaveBeenCalled();

		save.flush({ requestCode: 'REQ-2' });
		const refresh = http.expectOne(`${SC_API_URL}requests/REQ-2`);
		shell.saveDraft();
		shell.onWizardNext();
		tick(180);
		http.expectNone(request => request.method === 'POST');
		expect(shell.isSavingDraft()).toBe(true);
		expect(shell.draftSaveSucceeded()).toBe(false);

		refresh.flush({ requestCode: 'REQ-2', wizardSteps: [] });
		tick(250);
		harness.detectChanges();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		expect(shell.isSavingDraft()).toBe(false);
		expect(navigate).not.toHaveBeenCalled();
		expect(confirmationDialog()).not.toBeNull();
		expect(closeModal).not.toHaveBeenCalled();
		harness.fixture.destroy();
		tick(AvlAnimationMotionSpeedNormal);
		expect(confirmationDialog()).toBeNull();
		expect(closeModal).not.toHaveBeenCalled();
	}));

	it('keeps an in-flight draft alive when navigation is rejected', fakeAsync(() => {
		openStep();
		shell.saveDraft();
		tick(180);
		const save = http.expectOne(`${SC_API_URL}requests/REQ-2/location-identity/draft`);
		const router = TestBed.inject(Router);

		void router.navigateByUrl('/blocked');
		tick();

		expect(router.url).toBe('/locations/site-creation/overview/edit/REQ-2/location-identity');
		expect(save.cancelled).toBe(false);
		expect(shell.isSavingDraft()).toBe(true);
		let stepChangeResult: boolean | undefined;
		void router.navigateByUrl(
			'/locations/site-creation/overview/edit/REQ-2/location-classification',
		).then(result => (stepChangeResult = result));
		tick();
		expect(stepChangeResult).toBe(false);
		expect(router.url).toBe('/locations/site-creation/overview/edit/REQ-2/location-identity');
		expect(
			harness.routeDebugElement.query(By.directive(SiteCreationWizardLocationIdentityComponent)),
		).not.toBeNull();
		save.flush({ requestCode: 'REQ-2' });
		http.expectOne(`${SC_API_URL}requests/REQ-2`).flush({
			requestCode: 'REQ-2',
			wizardSteps: [],
		});
		tick(250);
		harness.detectChanges();
		http.expectOne(request => request.url.endsWith('/erps-destinations')).flush(['SAP']);
		expect(shell.isSavingDraft()).toBe(false);
		expect(confirmationDialog()).not.toBeNull();
		harness.fixture.destroy();
		tick(AvlAnimationMotionSpeedNormal);
	}));

	it('cancels the request refresh when the wizard is destroyed', fakeAsync(() => {
		openStep();
		shell.saveDraft();
		tick(180);
		http.expectOne(`${SC_API_URL}requests/REQ-2/location-identity/draft`).flush({ requestCode: 'REQ-2' });
		const refresh = http.expectOne(`${SC_API_URL}requests/REQ-2`);

		harness.fixture.destroy();

		expect(refresh.cancelled).toBe(true);
		expect(shell.draftSaveSucceeded()).toBe(false);
		expect(confirmationDialog()).toBeNull();
	}));
});
