import { Component, EnvironmentInjector, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Modal } from '@avolta-ag/ng-library/components/modal';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { HelperService } from 'app/core/services/helper.service';
import { of, Subject } from 'rxjs';
import { SITE_CREATION_ROUTES } from '../../site-creation-routes';
import { SiteCreationService } from '../../services';
import { SiteCreationEditComponent } from './site-creation-edit.component';
import { SiteCreationEditModalComponent } from './site-creation-edit-modal.component';
import { SiteCreationEditService } from './site-creation-edit.service';
import { SiteCreationRequest } from './models';

describe('SiteCreationEditModalComponent', () => {
	let fixture: ComponentFixture<SiteCreationEditModalComponent>;
	let closed: Subject<void>;
	let close: jest.Mock;
	let open: jest.Mock;
	let navigate: jest.SpyInstance;

	beforeEach(async () => {
		closed = new Subject<void>();
		close = jest.fn(() => closed.next());
		open = jest.fn(() => ({ close, afterClosed: closed.asObservable() }));
		await TestBed.configureTestingModule({
			imports: [SiteCreationEditModalComponent],
			providers: [
				provideRouter([]),
				{ provide: SiteCreationService, useValue: {} },
				SiteCreationEditService,
			],
		})
			.overrideComponent(SiteCreationEditModalComponent, {
				remove: { providers: [Modal] },
				add: { providers: [{ provide: Modal, useValue: { open } }] },
			})
			.compileComponents();
		navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
		fixture = TestBed.createComponent(SiteCreationEditModalComponent);
		fixture.detectChanges();
	});

	it.each(['isSaveQueued', 'isSavingDraft', 'isSavingStep', 'isSubmitting'] as const)(
		'blocks user dismissal while %s is active and allows it again when it settles',
		flag => {
			const editor = fixture.debugElement.injector.get(SiteCreationEditService);
			const { canClose } = open.mock.calls[0][1];
			expect(canClose()).toBe(true);

			editor[flag].set(true);
			expect(canClose()).toBe(false);

			editor[flag].set(false);
			expect(canClose()).toBe(true);
		},
	);

	it('opens the routed editor in an overlay that remains open during navigation', () => {
		expect(open).toHaveBeenCalledWith(
			SiteCreationEditComponent,
			expect.objectContaining({
				disposeOnNavigation: false,
				closable: true,
				fullscreenable: true,
				panelClass: 'site-creation-edit-modal',
			}),
		);
	});

	it('returns to the overview when the editor modal closes', () => {
		closed.next();
		expect(navigate).toHaveBeenCalledWith(['/locations/site-creation/overview']);
	});

	it('closes the overlay without navigating again when its route host is destroyed', () => {
		const editor = fixture.debugElement.injector.get(SiteCreationEditService);
		const request = new SiteCreationRequest();
		request.requestCode = 'REQ-1';
		editor.siteCreationRequest.set(request);
		editor.isSavingDraft.set(true);
		editor.registerActiveStep({
			isValid: signal(true),
			result: signal(null),
			getDraftResult: () => ({}),
		});
		fixture.destroy();
		expect(close).toHaveBeenCalledTimes(1);
		expect(navigate).not.toHaveBeenCalled();
		expect(editor.siteCreationRequest()).toBeNull();
		expect(editor.isSavingDraft()).toBe(false);
		expect(editor.supportsActiveStepDraft()).toBe(false);
	});
});

@Component({
	selector: 'test-site-overview',
	standalone: true,
	imports: [RouterOutlet],
	template: '<div>Site overview</div><router-outlet />',
})
class OverviewStubComponent {}

describe('routed Site Creation modal', () => {
	it.each(['/locations/site-creation/overview/new', '/locations/site-creation/overview/edit/REQ-1'])(
		'keeps the overview visible when opening and closing %s',
		async url => {
			const closed = new Subject<void>();
			const close = jest.fn();
			const open = jest.fn(() => ({ close, afterClosed: closed.asObservable() }));
			const overview = SITE_CREATION_ROUTES.find(route => route.path === 'overview');
			await TestBed.configureTestingModule({
				imports: [SiteCreationEditModalComponent],
				providers: [
					provideRouter([
						{
							path: 'locations/site-creation',
							children: [
								{ ...overview, loadComponent: undefined, component: OverviewStubComponent },
							],
						},
					]),
					{ provide: UserRouteAccessService, useValue: { canActivate: () => true } },
					{ provide: HelperService, useValue: { triggerSnackBar: jest.fn() } },
					{
						provide: SiteCreationService,
						useValue: {
							getSiteCreationRows: () =>
								of({
									content: [{
										requestCode: 'REQ-1',
										overallStatus: 'DRAFT',
										actionRequired: true,
									}],
								}),
						},
					},
				],
			})
				.overrideComponent(SiteCreationEditModalComponent, {
					remove: { providers: [Modal] },
					add: { providers: [{ provide: Modal, useValue: { open } }] },
				})
				.compileComponents();
			const router = TestBed.inject(Router);
			const harness = await RouterTestingHarness.create();

			await harness.navigateByUrl(url);
			expect(router.url).toBe(url);
			expect(harness.routeNativeElement.textContent).toContain('Site overview');
			expect(open).toHaveBeenCalledWith(SiteCreationEditComponent, expect.any(Object));

			const modalHost = harness.routeDebugElement.query(By.directive(SiteCreationEditModalComponent));
			const editor = modalHost.injector.get(SiteCreationEditService);
			expect(editor).toBe(
				modalHost.injector.get(EnvironmentInjector).get(SiteCreationEditService),
			);
			for (const flag of ['isSaveQueued', 'isSavingDraft', 'isSavingStep', 'isSubmitting'] as const) {
				editor[flag].set(true);
				expect(await router.navigateByUrl('/locations/site-creation/overview')).toBe(false);
				expect(router.url).toBe(url);
				expect(close).not.toHaveBeenCalled();
				editor[flag].set(false);
			}

			closed.next();
			await harness.fixture.whenStable();
			expect(router.url).toBe('/locations/site-creation/overview');
			expect(harness.routeNativeElement.textContent).toContain('Site overview');
			expect(close).toHaveBeenCalledTimes(1);
		},
	);
});
