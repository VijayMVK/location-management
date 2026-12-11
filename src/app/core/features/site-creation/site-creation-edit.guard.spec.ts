import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HelperService } from 'app/core/services/helper.service';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { of, throwError } from 'rxjs';
import { OverallStatus } from './components/site-creation-overview/site-creation-grid/constants';
import { SiteCreationService } from './services';
import { SITE_CREATION_ROUTES } from './site-creation-routes';

@Component({ selector: 'test-wizard-stub', standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
class WizardStubComponent {}

@Component({ selector: 'test-page-stub', standalone: true, template: '' })
class PageStubComponent {}

describe('site creation edit route status guard', () => {
	const getSiteCreationRows = jest.fn();
	const triggerSnackBar = jest.fn();
	let harness: RouterTestingHarness;
	let router: Router;

	beforeEach(async () => {
		getSiteCreationRows.mockReset();
		triggerSnackBar.mockReset();
		const overview = SITE_CREATION_ROUTES.find(route => route.path === 'overview');
		const editRoutes = overview.children.map(route => ({
			...route,
			loadComponent: undefined,
			component: WizardStubComponent,
			children: [{ path: 'physical-location', component: PageStubComponent }],
		}));
		TestBed.configureTestingModule({
			providers: [
				provideRouter([
					{
						path: 'locations/site-creation',
						children: [
							{ path: 'overview', component: WizardStubComponent, children: editRoutes },
						],
					},
				]),
				{ provide: SiteCreationService, useValue: { getSiteCreationRows } },
				{ provide: HelperService, useValue: { triggerSnackBar } },
				{ provide: UserRouteAccessService, useValue: { canActivate: () => true } },
			],
		});
		router = TestBed.inject(Router);
		harness = await RouterTestingHarness.create();
	});

	it('redirects a direct link to a pending request step before the wizard opens', async () => {
		getSiteCreationRows.mockReturnValue(of({
			content: [{ requestCode: 'SCR-00003', overallStatus: OverallStatus.PENDING_APPROVAL }],
		}));

		await harness.navigateByUrl('/locations/site-creation/overview/edit/SCR-00003/physical-location');

		expect(router.url).toBe('/locations/site-creation/overview');
		expect(triggerSnackBar).toHaveBeenCalledWith(
			'This request cannot be edited while pending approval.',
			10,
			'dismissable',
		);
		expect(getSiteCreationRows).toHaveBeenCalledWith({
			view: 'all',
			page: 0,
			size: 1,
			sort: ['requestCode,asc'],
			filters: { requestCode: 'SCR-00003' },
			filterConditions: [{ field: 'requestCode', condition: 'equals', operator: 'and' }],
		});
	});

	it.each([
		[OverallStatus.DRAFT, { actionRequired: true, availableActions: [] }],
		[OverallStatus.DRAFT, { actionRequired: false, availableActions: ['CONTINUE'] }],
		[OverallStatus.RETURNED_FOR_MODIFICATION, { actionRequired: true, availableActions: [] }],
		[OverallStatus.RETURNED_FOR_MODIFICATION, { actionRequired: false, availableActions: ['CONTINUE'] }],
	])('allows a direct link to %s when the backend grants edit', async (overallStatus, access) => {
		getSiteCreationRows.mockReturnValue(of({
			content: [{ requestCode: 'SCR-00003', overallStatus, ...access }],
		}));
		await harness.navigateByUrl('/locations/site-creation/overview/edit/SCR-00003/physical-location');
		expect(router.url).toBe('/locations/site-creation/overview/edit/SCR-00003/physical-location');
		expect(triggerSnackBar).not.toHaveBeenCalled();
	});

	it.each([
		OverallStatus.DRAFT,
		OverallStatus.RETURNED_FOR_MODIFICATION,
		OverallStatus.WAITING_FOR_INPUT,
		OverallStatus.BLOCKED,
		OverallStatus.APPROVED_IN_PROGRESS,
		OverallStatus.SITE_CREATED,
		OverallStatus.RECORD_COMPLETE,
		OverallStatus.REJECTED,
		OverallStatus.CANCELLED,
	])(
		'blocks a direct link to %s when the current user cannot edit it',
		async overallStatus => {
			getSiteCreationRows.mockReturnValue(of({
				content: [{
					requestCode: 'SCR-00003',
					overallStatus,
					actionRequired: false,
					availableActions: [],
				}],
			}));
			await harness.navigateByUrl('/locations/site-creation/overview/edit/SCR-00003/physical-location');
			expect(router.url).toBe('/locations/site-creation/overview');
			expect(triggerSnackBar).toHaveBeenCalledWith(
				'This request can only be edited by the requester.',
				10,
				'dismissable',
			);
		},
	);

	it.each([
		['lookup fails', () => throwError(() => new Error('API error'))],
		['request is missing', () => of({ content: [] })],
		['a different request is returned', () => of({ content: [{ requestCode: 'SCR-000030', overallStatus: OverallStatus.DRAFT }] })],
		['status is missing', () => of({ content: [{ requestCode: 'SCR-00003' }] })],
		['status is unknown', () => of({ content: [{ requestCode: 'SCR-00003', overallStatus: 'UNKNOWN' }] })],
	])('redirects with an error when the %s', async (_description, response) => {
		getSiteCreationRows.mockReturnValue(response());
		await harness.navigateByUrl('/locations/site-creation/overview/edit/SCR-00003/physical-location');
		expect(router.url).toBe('/locations/site-creation/overview');
		expect(triggerSnackBar).toHaveBeenCalledWith(
			'Unable to verify the site creation request status.',
			10,
			'dismissable',
		);
	});

	it('does not check status when starting a new request', async () => {
		await harness.navigateByUrl('/locations/site-creation/overview/new/physical-location');
		expect(router.url).toBe('/locations/site-creation/overview/new/physical-location');
		expect(getSiteCreationRows).not.toHaveBeenCalled();
	});
});
