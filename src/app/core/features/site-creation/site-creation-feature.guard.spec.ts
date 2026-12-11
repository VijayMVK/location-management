import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HelperService } from 'app/core/services/helper.service';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_ROUTES } from 'app/core/features/location-management/location-management-routes';
import { FEATURE_FLAG_MASTER_SWITCH, FEATURE_FLAG_SITE_CREATION_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { API_FEATURE_FLAGS_PUBLIC, FeatureFlagsService } from 'app/shared/services/feature-flags.service';

@Component({ standalone: true, template: '' })
class PageStubComponent {}

describe('Site Creation feature guard', () => {
	let harness: RouterTestingHarness;
	let router: Router;
	let http: HttpTestingController;
	const triggerSnackBar = jest.fn();

	beforeEach(async () => {
		triggerSnackBar.mockReset();
		const siteRoute = LOCATION_MANAGEMENT_ROUTES.find(route => route.path === 'site-creation');
		TestBed.configureTestingModule({
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideRouter([{
					path: 'locations',
					children: [
						{ path: 'overview', component: PageStubComponent },
						{
							...siteRoute,
							loadChildren: undefined,
							children: [
								{ path: 'overview', component: PageStubComponent, children: [
									{ path: 'new', component: PageStubComponent },
									{ path: 'edit/:id', component: PageStubComponent },
								] },
							],
						},
					],
				}]),
				{ provide: HelperService, useValue: { triggerSnackBar } },
				{ provide: UserRouteAccessService, useValue: { canActivate: () => true } },
			],
		});
		router = TestBed.inject(Router);
		http = TestBed.inject(HttpTestingController);
		harness = await RouterTestingHarness.create();
	});

	afterEach(() => http.verify());

	it.each([
		['/locations/site-creation/overview', true, true, true],
		['/locations/site-creation/overview', true, false, false],
		['/locations/site-creation/overview/new', false, true, false],
		['/locations/site-creation/overview/edit/123', true, false, false],
	])('checks flags before navigating to %s', async (url, masterEnabled, siteEnabled, allowed) => {
		const navigation = harness.navigateByUrl(url);
		await new Promise(resolve => setTimeout(resolve, 0));
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: masterEnabled,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: siteEnabled,
		});
		await navigation;

		expect(router.url).toBe(allowed ? url : '/locations/overview');
	});

	it('blocks navigation and reports a flag loading failure', async () => {
		const navigation = harness.navigateByUrl('/locations/site-creation/overview');
		await new Promise(resolve => setTimeout(resolve, 0));
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush('Failed', { status: 500, statusText: 'Server Error' });
		await navigation;

		expect(router.url).toBe('/locations/overview');
		expect(triggerSnackBar).toHaveBeenCalledWith('Feature flags could not be loaded.', 10, 'dismissable');
	});

	it('waits for a newer refresh before allowing navigation from previously enabled flags', async () => {
		const featureFlags = TestBed.inject(FeatureFlagsService);
		featureFlags.fetchFeatureFlags().subscribe();
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: true,
		});

		let navigationFinished = false;
		const navigation = harness.navigateByUrl('/locations/site-creation/overview')
			.then(result => {
				navigationFinished = true;
				return result;
			});
		await new Promise(resolve => setTimeout(resolve, 0));
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		featureFlags.refreshFeatureFlags().subscribe();
		const refreshRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);

		olderRequest.flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: false,
		});
		await new Promise(resolve => setTimeout(resolve, 0));
		expect(navigationFinished).toBe(false);

		refreshRequest.flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: false,
		});
		await navigation;

		expect(router.url).toBe('/locations/overview');
	});

	it('blocks navigation when a superseding refresh fails after flags were previously enabled', async () => {
		const featureFlags = TestBed.inject(FeatureFlagsService);
		featureFlags.fetchFeatureFlags().subscribe();
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: true,
		});

		const navigation = harness.navigateByUrl('/locations/site-creation/overview');
		await new Promise(resolve => setTimeout(resolve, 0));
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		featureFlags.refreshFeatureFlags().subscribe({ error: () => undefined });
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush('Failed', { status: 500, statusText: 'Server Error' });
		olderRequest.flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: true,
		});
		await navigation;

		expect(router.url).toBe('/locations/overview');
		expect(triggerSnackBar).toHaveBeenCalledWith('Feature flags could not be loaded.', 10, 'dismissable');
	});

	it('rechecks the flag when navigating between Site Creation child routes', async () => {
		const firstNavigation = harness.navigateByUrl('/locations/site-creation/overview');
		await new Promise(resolve => setTimeout(resolve, 0));
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: true,
		});
		await firstNavigation;

		const secondNavigation = harness.navigateByUrl('/locations/site-creation/overview/new');
		await new Promise(resolve => setTimeout(resolve, 0));
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: false,
		});
		await secondNavigation;

		expect(router.url).toBe('/locations/overview');
	});
});
