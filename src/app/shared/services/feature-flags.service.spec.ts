import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FeatureFlag } from '../models/feature-flags';
import { API_FEATURE_FLAGS, API_FEATURE_FLAGS_PUBLIC, FeatureFlagsService } from './feature-flags.service';

describe('FeatureFlagsService', () => {
	let service: FeatureFlagsService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
		service = TestBed.inject(FeatureFlagsService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it('shares public requests and uses the admin endpoint for the management list', () => {
		service.fetchFeatureFlags().subscribe();
		service.fetchFeatureFlags().subscribe();
		service.getFeatureFlagsList().subscribe();

		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({ FLAG: true });
		http.expectOne(API_FEATURE_FLAGS).flush([{ featureName: 'FLAG', enabled: false }]);
		expect(service.getFeatureFlag('FLAG')?.enabled).toBe(true);
	});

	it('maps the public flag states to FeatureFlag instances without admin metadata', () => {
		let flags: FeatureFlag[] = [];
		service.fetchFeatureFlags().subscribe(result => (flags = result));

		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			MASTER_SWITCH: true,
			COUNTRY_FLAGS_FEATURE: false,
			SITE_CREATION_FEATURE: true,
		});

		expect(flags).toHaveLength(3);
		expect(flags[0]).toBeInstanceOf(FeatureFlag);
		expect(flags.map(({ name, enabled }) => ({ name, enabled }))).toEqual([
			{ name: 'MASTER_SWITCH', enabled: true },
			{ name: 'COUNTRY_FLAGS_FEATURE', enabled: false },
			{ name: 'SITE_CREATION_FEATURE', enabled: true },
		]);
		expect(flags[0]).toMatchObject({
			description: '', lastModifiedBy: '', lastModified: '', reason: '', _disabled: false,
		});
		expect(service.getFeatureFlag('COUNTRY_FLAGS_FEATURE')?.enabled).toBe(false);
	});

	it('returns an empty list for an empty public map', () => {
		let flags: FeatureFlag[] | undefined;
		service.fetchFeatureFlags().subscribe(result => (flags = result));

		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({});

		expect(flags).toEqual([]);
	});

	it('refreshes after an update without letting an older request overwrite or replace the refresh', () => {
		service.fetchFeatureFlags().subscribe();
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe();
		const refreshRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);

		olderRequest.flush({ FLAG: false });
		service.fetchFeatureFlags().subscribe();
		http.expectNone(API_FEATURE_FLAGS_PUBLIC);
		refreshRequest.flush({ FLAG: true });

		expect(service.getFeatureFlag('FLAG')?.enabled).toBe(true);
	});

	it('does not overwrite a completed refresh with an older response', () => {
		service.fetchFeatureFlags().subscribe();
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe();
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({ FLAG: true });
		olderRequest.flush({ FLAG: false });

		expect(service.getFeatureFlag('FLAG')?.enabled).toBe(true);
	});

	it('returns the latest result to an older subscriber even when the refresh has already completed', () => {
		let olderResult: FeatureFlag[] | undefined;
		service.fetchFeatureFlags().subscribe(flags => (olderResult = flags));
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe();
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({ FLAG: false });

		olderRequest.flush({ FLAG: true });

		expect(olderResult?.[0].enabled).toBe(false);
	});

	it('propagates a failed refresh to superseded subscribers without retrying it', () => {
		const olderError = jest.fn();
		const refreshError = jest.fn();
		service.fetchFeatureFlags().subscribe({ error: olderError });
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe({ error: refreshError });
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush('Failed', { status: 500, statusText: 'Server Error' });

		olderRequest.flush({ FLAG: true });

		expect(olderError).toHaveBeenCalledTimes(1);
		expect(refreshError).toHaveBeenCalledTimes(1);
		http.expectNone(API_FEATURE_FLAGS_PUBLIC);
	});

	it('follows multiple refreshes even if an older request fails', () => {
		let olderResult: FeatureFlag[] | undefined;
		service.fetchFeatureFlags().subscribe(flags => (olderResult = flags));
		const olderRequest = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe();
		const firstRefresh = http.expectOne(API_FEATURE_FLAGS_PUBLIC);
		service.refreshFeatureFlags().subscribe();
		const latestRefresh = http.expectOne(API_FEATURE_FLAGS_PUBLIC);

		olderRequest.flush('Failed', { status: 500, statusText: 'Server Error' });
		firstRefresh.flush({ FLAG: true });
		expect(olderResult).toBeUndefined();
		latestRefresh.flush({ FLAG: false });

		expect(olderResult?.[0].enabled).toBe(false);
	});

	it('allows a new fetch after the current request fails', () => {
		service.fetchFeatureFlags().subscribe({ error: () => undefined });
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush('Failed', { status: 500, statusText: 'Server Error' });
		let result: FeatureFlag[] | undefined;

		service.fetchFeatureFlags().subscribe(flags => (result = flags));
		http.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({ FLAG: true });

		expect(result?.[0].enabled).toBe(true);
	});
});
