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
import { MatDialog } from '@angular/material/dialog';
import { AlertService } from 'app/core/services/alert.service';
import { FeatureFlag } from 'app/shared/models/feature-flags';
import { of, Subject } from 'rxjs';
import { API_FEATURE_FLAGS, API_FEATURE_FLAGS_PUBLIC, FeatureFlagsService } from '../../../../shared/services/feature-flags.service';
import { FeatureFlagsComponent } from './feature-flags.component';

describe('FeatureFlagsComponent', () => {
	let component: FeatureFlagsComponent;
	let fixture: ComponentFixture<FeatureFlagsComponent>;
	let httpMock: HttpTestingController;
	let matDialog: { open: jest.Mock };
	let alertService: { error: jest.Mock };

	beforeEach(async () => {
		matDialog = { open: jest.fn() };
		alertService = { error: jest.fn() };

		await TestBed.configureTestingModule({
			imports: [FeatureFlagsComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				{ provide: MatDialog, useValue: matDialog },
				{ provide: AlertService, useValue: alertService },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(FeatureFlagsComponent);
		component = fixture.componentInstance;
		(component as any).matDialog = matDialog;
		httpMock = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpMock.verify();
	});

	it('loads feature flags and derives the last-modified-by filter options on initialization', () => {
		component.ngOnInit();

		const request = httpMock.expectOne(API_FEATURE_FLAGS);
		expect(request.request.method).toBe('GET');
		request.flush([
			featureToggle('MASTER_SWITCH', true, 'Administrator'),
			featureToggle('NEW_CHECKOUT', false, 'Editor'),
		]);
		httpMock.expectNone(API_FEATURE_FLAGS_PUBLIC);

		expect(component.loading()).toBe(false);
		expect(component.featureFlags()).toEqual([
			expect.objectContaining({
				name: 'MASTER_SWITCH',
				description: 'MASTER_SWITCH description',
				enabled: true,
				lastModifiedBy: 'Administrator',
			}),
			expect.objectContaining({
				name: 'NEW_CHECKOUT',
				description: 'NEW_CHECKOUT description',
				enabled: false,
				lastModifiedBy: 'Editor',
			}),
		]);
		expect(component.lastModifiedByOptions()).toEqual([{ name: 'Administrator' }, { name: 'Editor' }]);
	});

	it('disables every flag when the master switch is disabled', () => {
		component.ngOnInit();

		httpMock
			.expectOne(API_FEATURE_FLAGS)
			.flush([
				featureToggle('MASTER_SWITCH', false, 'Administrator'),
				featureToggle('NEW_CHECKOUT', true, 'Editor'),
			]);

		expect(component.featureFlags().every(flag => flag._disabled)).toBe(true);
	});

	it('shows an error alert when feature flags cannot be loaded', () => {
		component.ngOnInit();

		httpMock.expectOne(API_FEATURE_FLAGS).flush(null, { status: 500, statusText: 'Server Error' });

		expect(component.loading()).toBe(false);
		expect(alertService.error).toHaveBeenCalledWith('Feature flags could not be loaded.', null, null);
	});

	it('filters the table using the search field value', () => {
		const table = { filterGlobal: jest.fn() } as any;
		const event = { target: { value: 'checkout' } } as unknown as InputEvent;

		component.filter(table, event);

		expect(table.filterGlobal).toHaveBeenCalledWith('checkout', 'contains');
	});

	it('filters a multiselect using the selected names', () => {
		const filterCallback = jest.fn();

		component.filterMultiselect(
			{ value: ['Administrator', { name: 'Editor' }, undefined] } as any,
			filterCallback,
		);

		expect(filterCallback).toHaveBeenCalledWith(['Administrator', 'Editor']);
	});

	it('updates a confirmed enabled change and reloads the flags', () => {
		const featureFlag = new FeatureFlag(featureToggle('NEW_CHECKOUT', false, 'Administrator'));
		component.featureFlags.set([featureFlag]);
		matDialog.open.mockReturnValue({
			afterClosed: () => of({ enabled: true, reason: 'Business approved' }),
		});

		component.onEnabledChange(featureFlag, true);

		const updateRequest = httpMock.expectOne(`${API_FEATURE_FLAGS}/NEW_CHECKOUT`);
		expect(updateRequest.request.method).toBe('PUT');
		expect(updateRequest.request.body).toMatchObject({
			featureName: 'NEW_CHECKOUT',
			enabled: true,
			reason: 'Business approved',
		});
		updateRequest.flush(featureToggle('NEW_CHECKOUT', true, 'Administrator', 'Business approved'));

		httpMock
			.expectOne(API_FEATURE_FLAGS)
			.flush([
				featureToggle('MASTER_SWITCH', true, 'Administrator'),
				featureToggle('NEW_CHECKOUT', true, 'Administrator', 'Business approved'),
			]);
		httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			MASTER_SWITCH: true,
			NEW_CHECKOUT: true,
		});

		expect(component.featureFlags().find(flag => flag.name === 'NEW_CHECKOUT')?.enabled).toBe(true);
		expect(TestBed.inject(FeatureFlagsService).getFeatureFlag('NEW_CHECKOUT')?.enabled).toBe(true);
	});

	it('restores the previous enabled value when the update dialog is cancelled', () => {
		component.ngOnInit();
		httpMock
			.expectOne(API_FEATURE_FLAGS)
			.flush([
				featureToggle('MASTER_SWITCH', true, 'Administrator'),
				featureToggle('NEW_CHECKOUT', false, 'Administrator'),
			]);
		const featureFlag = component.featureFlags().find(flag => flag.name === 'NEW_CHECKOUT')!;
		matDialog.open.mockReturnValue({ afterClosed: () => of(undefined) });

		component.onEnabledChange(featureFlag, true);

		expect(component.featureFlags()[0].enabled).toBe(true);
		expect(component.featureFlags()[1].enabled).toBe(false);
	});

	it('restores the original value and shows an error alert when an update fails', () => {
		component.ngOnInit();
		httpMock
			.expectOne(API_FEATURE_FLAGS)
			.flush([
				featureToggle('MASTER_SWITCH', true, 'Administrator'),
				featureToggle('NEW_CHECKOUT', false, 'Administrator'),
			]);
		const featureFlag = component.featureFlags().find(flag => flag.name === 'NEW_CHECKOUT')!;
		matDialog.open.mockReturnValue({
			afterClosed: () => of({ enabled: true, reason: 'Business approved' }),
		});

		component.onEnabledChange(featureFlag, true);
		httpMock
			.expectOne(`${API_FEATURE_FLAGS}/NEW_CHECKOUT`)
			.flush(null, { status: 500, statusText: 'Server Error' });

		expect(component.featureFlags().find(flag => flag.name === 'NEW_CHECKOUT')?.enabled).toBe(false);
		expect(component.featureFlags().find(flag => flag.name === 'NEW_CHECKOUT')?.reason).toBe('');
		expect(component.loading()).toBe(false);
		expect(alertService.error).toHaveBeenCalledWith('Feature flag could not be updated.', null, null);
	});

	it('reports a public refresh failure without losing the updated admin list', () => {
		const featureFlag = new FeatureFlag(featureToggle('NEW_CHECKOUT', false, 'Administrator'));
		component.featureFlags.set([featureFlag]);
		matDialog.open.mockReturnValue({
			afterClosed: () => of({ enabled: true, reason: 'Business approved' }),
		});

		component.onEnabledChange(featureFlag, true);
		httpMock.expectOne(`${API_FEATURE_FLAGS}/NEW_CHECKOUT`)
			.flush(featureToggle('NEW_CHECKOUT', true, 'Administrator', 'Business approved'));
		httpMock.expectOne(API_FEATURE_FLAGS).flush([featureToggle('NEW_CHECKOUT', true, 'Administrator')]);
		httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush(null, { status: 500, statusText: 'Server Error' });

		expect(component.featureFlags()[0].enabled).toBe(true);
		expect(alertService.error).toHaveBeenCalledWith('Feature flags could not be refreshed.', null, null);
	});

	it('does not update when the selected flag is no longer available', () => {
		const featureFlag = new FeatureFlag(featureToggle('NEW_CHECKOUT', false, 'Administrator'));
		const dialogResult = new Subject<{ enabled: boolean; reason: string }>();
		component.featureFlags.set([featureFlag]);
		matDialog.open.mockReturnValue({ afterClosed: () => dialogResult });

		component.onEnabledChange(featureFlag, true);
		component.featureFlags.set([]);
		dialogResult.next({ enabled: true, reason: 'Business approved' });
		dialogResult.complete();

		httpMock.expectNone(`${API_FEATURE_FLAGS}/NEW_CHECKOUT`);
		expect(component.featureFlags()).toEqual([]);
	});
});

function featureToggle(featureName: string, enabled: boolean, lastModifiedBy: string, reason = '') {
	return {
		featureName,
		description: `${featureName} description`,
		enabled,
		lastModifiedBy,
		lastModifiedDate: '2026-01-15T10:30:00.000Z',
		reason,
	};
}
