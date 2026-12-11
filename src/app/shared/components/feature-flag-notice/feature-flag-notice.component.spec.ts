jest.mock('dayjs', () => ({
	__esModule: true,
	default: jest.fn(() => ({
		isValid: () => true,
		format: () => '2026-01-15 10-30',
	})),
}));

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_FEATURE_FLAGS_PUBLIC } from 'app/shared/services/feature-flags.service';
import {
	DEFAULT_TOOLTIP,
	ERROR_TOOLTIP,
	FeatureFlagNoticeComponent,
} from './feature-flag-notice.component';

describe('FeatureFlagNoticeComponent', () => {
	let component: FeatureFlagNoticeComponent;
	let fixture: ComponentFixture<FeatureFlagNoticeComponent>;
	let httpMock: HttpTestingController;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [FeatureFlagNoticeComponent],
			providers: [provideHttpClient(), provideHttpClientTesting()],
		}).compileComponents();

		fixture = TestBed.createComponent(FeatureFlagNoticeComponent);
		component = fixture.componentInstance;
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it('hides the notice without requesting flags when none are required', () => {
		fixture.componentRef.setInput('necessaryFeatureFlags', undefined as any);

		component.ngOnInit();

		expect(component.isHidden()).toBe(true);
		httpMock.expectNone(API_FEATURE_FLAGS_PUBLIC);
	});

	it('shows the notice when a required feature is enabled', () => {
		fixture.componentRef.setInput('necessaryFeatureFlags', ['NEW_CHECKOUT']);

		component.ngOnInit();
		httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			MASTER_SWITCH: true,
			NEW_CHECKOUT: true,
		});

		expect(component.loading()).toBe(false);
		expect(component.isHidden()).toBe(false);
		expect(component.tooltip()).toBe(DEFAULT_TOOLTIP);
	});

	it('hides the notice when no required feature is enabled', () => {
		fixture.componentRef.setInput('necessaryFeatureFlags', ['NEW_CHECKOUT']);

		component.ngOnInit();
		httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			MASTER_SWITCH: true,
			NEW_CHECKOUT: false,
		});

		expect(component.loading()).toBe(false);
		expect(component.isHidden()).toBe(true);
	});

	it('shows the refresh state when loading feature flags fails', () => {
		fixture.componentRef.setInput('necessaryFeatureFlags', ['NEW_CHECKOUT']);

		component.ngOnInit();
		httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush(null, { status: 500, statusText: 'Server Error' });

		expect(component.loading()).toBe(false);
		expect(component.hasError()).toBe(true);
		expect(component.tooltip()).toBe(ERROR_TOOLTIP);
	});
});
