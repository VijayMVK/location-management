import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormField } from '@avolta-ag/ng-library/components/form-field';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { LOCATION_BRANDS } from 'app/shared/constants/location-management-form.constants';
import { CORE_MAIN, FOOD_AND_BEVERAGE } from 'app/shared/constants/shop-types.constants';
import { environment } from 'src/environments/environment';
import { SC_API_URL } from '../../../../services/site-creation.service';
import { SiteCreationWizardStepIndex } from '../..';
import {
	CompanySelectionStepResult,
	CountryDTO,
	IdCodeDescriptionDto,
	LocationClassificationStepResult,
	SiteCreationRequest,
	toEnrichmentFormValue,
	toEnrichmentStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { EnrichmentService } from './enrichment.service';
import { SiteCreationWizardEnrichmentComponent } from './site-creation-wizard-enrichment.component';
import { WeekTimeSettingComponent } from './week-time-setting/week-time-setting.component';

const LOCATION_API_URL = `${environment.serverApiUrl}api/sm`;
const CURRENCIES_URL = `${LOCATION_API_URL}/location-currencies`;
const BRANDS_URL = `${LOCATION_API_URL}/location/brands`;
const ENUMS_URL = `${LOCATION_API_URL}/enums`;

describe('SiteCreationWizardEnrichmentComponent', () => {
	let component: SiteCreationWizardEnrichmentComponent;
	let fixture: ComponentFixture<SiteCreationWizardEnrichmentComponent>;
	let http: HttpTestingController;
	let service: SiteCreationEditService;
	const chileanPeso = { id: 1, code: 'CLP', description: 'Chilean Peso' };
	const usDollar = { id: 2, code: 'USD', description: 'US Dollar' };
	const panamanianBalboa = { id: 3, code: 'PAB', description: 'Panamanian Balboa' };

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardEnrichmentComponent],
			providers: [
				SiteCreationEditService,
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
			],
		}).compileComponents();

		service = TestBed.inject(SiteCreationEditService);
		http = TestBed.inject(HttpTestingController);
		createComponent();
	});

	afterEach(() => http.verify());

	function createComponent(
		currencies: IdCodeDescriptionDto[] = [],
		responses: Record<string, unknown> = {},
	): void {
		fixture?.destroy();
		fixture = TestBed.createComponent(SiteCreationWizardEnrichmentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		http.expectOne(CURRENCIES_URL).flush(currencies);
		flushLookups(responses);
	}

	function flushLookups(responses: Record<string, unknown> = {}): void {
		const defaults: Record<string, unknown> = {
			[BRANDS_URL]: { content: [] },
			[`${ENUMS_URL}/pos-techs`]: [],
			[`${ENUMS_URL}/pos-tech-types`]: [],
			[`${ENUMS_URL}/dufry-brands`]: [],
			[`${ENUMS_URL}/shop-brands`]: [],
			[`${ENUMS_URL}/avolta-fb-brands`]: [],
			[`${ENUMS_URL}/external-fb-mono-brands`]: [],
			[`${ENUMS_URL}/external-fb-multi-brands`]: { content: [] },
			[`${ENUMS_URL}/service-formats`]: [],
			[`${ENUMS_URL}/kitchen-concepts`]: [],
		};
		for (let round = 0; round < 10; round++) {
			fixture.detectChanges();
			const requests = http.match(request => request.url in defaults);
			if (requests.length === 0) {
				return;
			}
			for (const request of requests) {
				if (!request.cancelled) {
					expect(request.request.method).toBe('GET');
					request.flush(responses[request.request.url] ?? defaults[request.request.url]);
				}
			}
		}
		throw new Error('Enrichment lookups did not settle after 10 rounds.');
	}

	it('associates numeric inputs with their visible labels and accessible names', () => {
		// Apply IDs assigned by the form field after rendering.
		fixture.detectChanges();
		for (const [name, label] of [
			['numberOfPosDeployed', 'Number of POS deployed'],
			['totalContractualSpace', 'Total Contractual Space'],
			['gpsLatitude', 'GPS Latitude'],
			['gpsLongitude', 'GPS Longitude'],
		]) {
			const input: HTMLInputElement = fixture.debugElement.query(
				By.css(`input[formControlName="${name}"]`),
			).nativeElement;
			const visibleLabel = input.closest('av-form-field')?.querySelector('label');

			expect(input.id).not.toBe('');
			expect(visibleLabel?.htmlFor).toBe(input.id);
			expect(visibleLabel?.textContent?.trim()).toBe(label);
			expect(input.getAttribute('aria-label')).toBe(label);
		}
	});

	it('shows optional contract and landlord inputs in their enrichment section', () => {
		// Apply IDs assigned by the form field after rendering.
		fixture.detectChanges();
		const columns = fixture.nativeElement.querySelectorAll(
			'av-fieldset[title="Contract and landlord enrichment"] .classification-fields > .classification-fields__column',
		);
		expect(columns).toHaveLength(1);
		expect(
			fixture.nativeElement.querySelector(
				'av-fieldset[title="Currency and operational enrichment"] input[formControlName="totalContractualSpace"]',
			),
		).not.toBeNull();
		for (const [name, label] of [
			['contractCode', 'Contract Code'],
			['contractDescription', 'Contract Description'],
			['landlordCode', 'Landlord Code'],
			['landlordDescription', 'Landlord Description'],
		]) {
			const input: HTMLInputElement = fixture.nativeElement.querySelector(`input[formControlName="${name}"]`);
			expect(input.closest('av-fieldset')?.getAttribute('title')).toBe('Contract and landlord enrichment');
			expect(input.closest('.classification-fields__column')).toBe(columns[0]);
			expect(input.closest('av-form-field')?.querySelector('label')?.htmlFor).toBe(input.id);
			expect(input.getAttribute('aria-label')).toBe(label);
			expect(input.required).toBe(false);
			const field = fixture.debugElement.query(By.css(`av-form-field:has(input[formControlName="${name}"])`));
			expect(field.injector.get(Tooltip).tooltipText()).toBeTruthy();
		}
		expect(component.enrichmentForm.valid).toBe(true);
	});

	it('omits the Hybrid Flag from the enrichment context summary', () => {
		setClassificationContext({ hybridFlag: true });

		expect(component.contextSummaryItems().map(({ label }) => label)).not.toContain('Hybrid Flag');
		flushLookups();
	});

	it('removes ampersands from brand lookup parameters without changing other characters', () => {
		for (const [brand, sanitizedBrand] of [
			['F&B & Retail', 'FB%20%20Retail'],
			['Retail', 'Retail'],
			['&&', ''],
			['', ''],
		]) {
			TestBed.inject(EnrichmentService).getAvoltaFbBrands(brand).subscribe();
			http.expectOne(`${ENUMS_URL}/avolta-fb-brands?locationBrand=${sanitizedBrand}&query=`).flush([]);
		}
	});

	it('shows the skip information only while enrichment can be skipped', () => {
		const skipInfo = () => fixture.debugElement.query(By.css('av-alert[severity="info"]'));
		expect(service.canSkipEnrichment()).toBe(true);
		expect(skipInfo()).not.toBeNull();

		component.enrichmentForm.controls.numberOfPosDeployed.setValue(2);
		component.enrichmentForm.controls.numberOfPosDeployed.markAsDirty();
		fixture.detectChanges();

		expect(service.canSkipEnrichment()).toBe(false);
		expect(skipInfo()).toBeNull();

		component.enrichmentForm.markAsPristine();
		fixture.detectChanges();
		expect(skipInfo()).not.toBeNull();
	});

	it('hides the skip information for previously saved enrichment even when pristine', () => {
		service.siteCreationRequest.set({
			...new SiteCreationRequest(),
			enrichment: toEnrichmentStepResult(component.enrichmentForm.getRawValue(), {
				currencies: [],
				avoltaRetailBrands: [],
				avoltaFbBrands: [],
				externalRetailMonobrands: [],
				externalFbMonobrands: [],
				externalRetailMultibrands: [],
				externalFbMultibrands: [],
				serviceFormats: [],
				kitchenConcepts: [],
			}),
		});
		createComponent();

		expect(component.enrichmentForm.pristine).toBe(true);
		expect(service.canSkipEnrichment()).toBe(false);
		expect(fixture.debugElement.query(By.css('av-alert[severity="info"]'))).toBeNull();
	});

	it('allows skipping an untouched step prepopulated only with operations grouping', () => {
		service.loadSiteCreationRequestData('REQ-7').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-7`).flush({
			requestCode: 'REQ-7',
			enrichment: { operationsGrouping: 'Backend group' },
		});
		createComponent();

		expect(component.enrichmentForm.controls.operationsGrouping.value).toBe('Backend group');
		expect(component.enrichmentForm.pristine).toBe(true);
		expect(service.canSkipEnrichment()).toBe(true);
		expect(fixture.debugElement.query(By.css('av-alert[severity="info"]'))).not.toBeNull();

		component.enrichmentForm.controls.operationsGrouping.setValue('Changed group');
		component.enrichmentForm.controls.operationsGrouping.markAsDirty();
		fixture.detectChanges();

		expect(service.canSkipEnrichment()).toBe(false);
		expect(fixture.debugElement.query(By.css('av-alert[severity="info"]'))).toBeNull();
	});

	it('does not skip when another saved field is present alongside operations grouping', () => {
		service.loadSiteCreationRequestData('REQ-7').subscribe();
		http.expectOne(`${SC_API_URL}requests/REQ-7`).flush({
			requestCode: 'REQ-7',
			enrichment: { operationsGrouping: 'Backend group', numberOfPosDeployed: null },
		});
		createComponent();

		expect(component.enrichmentForm.pristine).toBe(true);
		expect(service.canSkipEnrichment()).toBe(false);
		expect(fixture.debugElement.query(By.css('av-alert[severity="info"]'))).toBeNull();
	});

	it('shows placeholders when saved company and classification context are missing', () => {
		expect(component.contextSummaryItems()).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ label: 'Country', value: 'Not yet provided' }),
				expect.objectContaining({ label: 'Business Type', value: 'Not yet provided' }),
				expect.objectContaining({ label: 'Site type Level 2', value: 'Not yet provided' }),
				expect.objectContaining({ label: 'Shop Type', value: 'Not yet provided' }),
			]),
		);
	});

	it('limits shop-type fields and tooltips to their supported shop types', () => {
		setClassificationContext({ shopType: { id: 6, code: CORE_MAIN } });
		flushLookups();

		expect(component.enrichmentForm.controls.isMainShopWalkthrough.enabled).toBe(true);
		expect(component.isMainShopWalkthroughTooltip()).toBe(
			'Indicate whether the Core Main shop is a walkthrough concept.',
		);
		expect(component.enrichmentForm.controls.serviceFormat.disabled).toBe(true);
		expect(component.enrichmentForm.controls.kitchenConcept.disabled).toBe(true);
		expect(component.serviceFormatTooltip()).toBe('Available only when Shop Type = Food & Beverage.');
		expect(component.kitchenConceptTooltip()).toBe('Available only when Shop Type = Food & Beverage.');

		setClassificationContext({ shopType: { id: 7, code: FOOD_AND_BEVERAGE } });
		flushLookups();

		expect(component.enrichmentForm.controls.isMainShopWalkthrough.disabled).toBe(true);
		expect(component.enrichmentForm.controls.isMainShopWalkthrough.value).toBe(false);
		expect(component.isMainShopWalkthroughTooltip()).toBe('Available only when Shop Type = Core Main.');
		expect(component.enrichmentForm.controls.serviceFormat.enabled).toBe(true);
		expect(component.enrichmentForm.controls.kitchenConcept.enabled).toBe(true);
		expect(component.serviceFormatTooltip()).toBe(
			'Select the Service Format for this Food & Beverage shop.',
		);
		expect(component.kitchenConceptTooltip()).toBe(
			'Select the Kitchen Concept for this Food & Beverage shop.',
		);
	});

	it('displays currency codes and descriptions without changing the selected code', () => {
		createComponent([usDollar, chileanPeso]);
		component.enrichmentForm.controls.localSellingCurrency.setValue('USD');
		fixture.detectChanges();

		expect(component.localSellingCurrencyOptions()).toEqual([
			{ key: 'CLP', label: 'CLP - Chilean Peso' },
			{ key: 'USD', label: 'USD - US Dollar' },
		]);
		expect(component.enrichmentForm.controls.localSellingCurrency.value).toBe('USD');
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({ localSellingCurrency: usDollar }),
		);
	});

	it('sorts currency options without changing the first matching country-currency default', () => {
		setCountry({ code: 'PA', codeIso: 'PAN', codeAlternative: 'PAN' });
		createComponent([usDollar, panamanianBalboa]);

		expect(component.localSellingCurrencyOptions().map(option => option.key)).toEqual(['PAB', 'USD']);
		expect(component.enrichmentForm.controls.localSellingCurrency.value).toBe('USD');
	});

	it('preselects the country currency when its HTTP response arrives after the form is displayed', () => {
		fixture.destroy();
		setCountry({ code: 'CL', codeIso: 'CHL', codeAlternative: 'CHL' });
		fixture = TestBed.createComponent(SiteCreationWizardEnrichmentComponent);
		component = fixture.componentInstance;
		flushLookups();

		expect(component.enrichmentForm.controls.localSellingCurrency.value).toBeNull();
		http.expectOne(CURRENCIES_URL).flush([usDollar, chileanPeso]);
		fixture.detectChanges();

		expect(component.enrichmentForm.controls.localSellingCurrency.value).toBe('CLP');
		expect(component.enrichmentForm.pristine).toBe(true);
	});

	it('preselects the sole POS technology and type without marking the form as edited', () => {
		createComponent([], {
			[`${ENUMS_URL}/pos-techs`]: [{ id: 1, code: '3rd party' }],
			[`${ENUMS_URL}/pos-tech-types`]: [{ id: 2, code: 'Local POS' }],
		});
		expect(component.posTechnologyOptions()).toEqual([{ key: '3rd party', label: '3rd party' }]);
		expect(component.enrichmentForm.controls.posTechnology.value).toBe('3rd party');
		expect(component.posTechnologyTypeOptions()).toEqual([{ key: 'Local POS', label: 'Local POS' }]);
		expect(component.enrichmentForm.controls.posTechnologyType.value).toBe('Local POS');
		expect(component.enrichmentForm.controls.posTechnologyType.enabled).toBe(true);
		expect(component.enrichmentForm.pristine).toBe(true);
		expect(service.canSkipEnrichment()).toBe(true);
	});

	it('keeps POS type disabled until a technology is chosen when multiple technologies are available', () => {
		createComponent([], {
			[`${ENUMS_URL}/pos-techs`]: [
				{ id: 1, code: '3rd party' },
				{ id: 3, code: 'SAP' },
			],
			[`${ENUMS_URL}/pos-tech-types`]: [{ id: 2, code: 'Local POS' }],
		});
		expect(component.enrichmentForm.controls.posTechnology.value).toBeNull();
		expect(component.posTechnologyTypeOptions()).toEqual([]);
		expect(component.enrichmentForm.controls.posTechnologyType.disabled).toBe(true);
		expect(component.enrichmentForm.controls.posTechnologyType.value).toBeNull();

		component.enrichmentForm.controls.posTechnology.setValue('3rd party');
		fixture.detectChanges();

		expect(component.posTechnologyTypeOptions()).toEqual([{ key: 'Local POS', label: 'Local POS' }]);
		expect(component.enrichmentForm.controls.posTechnologyType.value).toBe('Local POS');
		expect(component.enrichmentForm.controls.posTechnologyType.enabled).toBe(true);
	});

	it('disables the weekly editor for 24/7 trading without discarding the schedule', () => {
		const editor = fixture.debugElement
			.query(By.directive(WeekTimeSettingComponent))
			.injector.get(WeekTimeSettingComponent);
		const workingDays = component.enrichmentForm.controls.locationWorkingDays.value;

		component.enrichmentForm.controls.is24HoursValue.setValue('Yes');
		fixture.detectChanges();
		expect(editor.disabled()).toBe(true);
		expect(component.enrichmentForm.controls.locationWorkingDays.value).toEqual(workingDays);

		component.enrichmentForm.controls.is24HoursValue.setValue('Airport Operating hours');
		fixture.detectChanges();
		expect(editor.disabled()).toBe(true);
		expect(component.enrichmentForm.controls.locationWorkingDays.value).toEqual(workingDays);

		component.enrichmentForm.controls.is24HoursValue.setValue('No');
		fixture.detectChanges();
		expect(editor.disabled()).toBe(false);
		expect(component.enrichmentForm.controls.locationWorkingDays.value).toEqual(workingDays);
	});

	it('keeps invalid raw draft values, disabled controls and the pristine skip contract', () => {
		const register = jest.spyOn(service, 'registerActiveStep');
		createComponent();
		const step = register.mock.calls[0][0];
		expect(step.isUntouched()).toBe(true);

		component.enrichmentForm.controls.numberOfPosDeployed.setValue(-1);
		component.enrichmentForm.markAsDirty();
		expect(step.isUntouched()).toBe(false);
		expect(service.isActiveStepValid()).toBe(false);
		expect(service.canSaveActiveStepDraft()).toBe(true);
		expect(component.enrichmentForm.controls.avoltaRetailBrand.disabled).toBe(true);
		expect(step.getDraftResult()).toEqual(component.enrichmentForm.getRawValue());
		expect(step.getDraftResult()).toEqual(
			expect.objectContaining({ numberOfPosDeployed: -1, avoltaRetailBrand: null }),
		);
	});

	it.each(['fromTime', 'toTime'] as const)(
		'blocks Next when an open day has no %s, but preserves the missing time for drafts',
		field => {
			const register = jest.spyOn(service, 'registerActiveStep');
			createComponent();
			const step = register.mock.calls[0][0];
			const editor = fixture.debugElement.query(By.directive(WeekTimeSettingComponent))
				.componentInstance as WeekTimeSettingComponent;
			const monday = editor.rows[0];
			const schedule = component.enrichmentForm.controls.locationWorkingDays;
			monday[field].setValue(null);
			fixture.detectChanges();

			expect(schedule.hasError('requiredWorkingDayTimes')).toBe(true);
			expect(service.isActiveStepValid()).toBe(false);
			expect(service.activeStepResult()).toBeNull();
			expect(service.canSkipEnrichment()).toBe(false);
			expect(service.canSaveActiveStepDraft()).toBe(true);
			expect(step.getDraftResult()).toEqual(
				expect.objectContaining({
					locationWorkingDays: expect.arrayContaining([
						expect.objectContaining({
							workingDay: 'Monday',
							[field === 'fromTime' ? 'openingHour' : 'closingHour']: '',
						}),
					]),
				}),
			);
			expect(fixture.nativeElement.textContent).toContain(
				'Enter both From Time and To Time for each open day.',
			);

			editor.startUnifyingHours();
			expect(service.isActiveStepValid()).toBe(false);
			editor.cancelUnifiedHours();

			monday.open.setValue(false);
			expect(schedule.valid).toBe(true);
			expect(service.isActiveStepValid()).toBe(true);
			monday.open.setValue(true);
			expect(service.isActiveStepValid()).toBe(false);

			component.enrichmentForm.controls.is24HoursValue.setValue('Yes');
			fixture.detectChanges();
			expect(schedule.valid).toBe(true);
			expect(service.isActiveStepValid()).toBe(true);
			component.enrichmentForm.controls.is24HoursValue.setValue('Airport Operating hours');
			fixture.detectChanges();
			expect(schedule.valid).toBe(true);
			expect(service.isActiveStepValid()).toBe(true);
			component.enrichmentForm.controls.is24HoursValue.setValue('No');
			fixture.detectChanges();
			expect(service.isActiveStepValid()).toBe(false);

			monday[field].setValue(new Date('2026-11-05T00:00:00Z'));
			fixture.detectChanges();
			expect(schedule.valid).toBe(true);
			expect(service.isActiveStepValid()).toBe(true);
			expect(fixture.nativeElement.textContent).not.toContain(
				'Enter both From Time and To Time for each open day.',
			);
		},
	);

	it('restores missing draft times as invalid and repairs them when unified hours are confirmed', () => {
		service.siteCreationRequest.set({
			...new SiteCreationRequest(),
			enrichment: {
				...component.enrichmentForm.getRawValue(),
				localSellingCurrency: null,
				avoltaRetailBrand: null,
				avoltaFbBrand: null,
				externalRetailMonobrand: null,
				externalFbMonobrand: null,
				externalRetailMultibrands: null,
				externalFbMultibrands: null,
				serviceFormat: null,
				kitchenConcept: null,
				locationWorkingDays: [
					{
						workingDay: 'Monday',
						open: true,
						openingHour: '',
						closingHour: '',
						nextDay: false,
					},
				],
			},
		});
		createComponent();
		const editor = fixture.debugElement
			.query(By.directive(WeekTimeSettingComponent))
			.injector.get(WeekTimeSettingComponent);

		expect(editor.rows[0].fromTime.value).toBeNull();
		expect(editor.rows[0].toTime.value).toBeNull();
		expect(component.enrichmentForm.pristine).toBe(true);
		expect(component.enrichmentForm.controls.locationWorkingDays.invalid).toBe(true);
		expect(service.isActiveStepValid()).toBe(false);
		expect(service.canSkipEnrichment()).toBe(false);

		editor.startUnifyingHours();
		editor.confirmUnifiedHours();
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({
				locationWorkingDays: expect.arrayContaining([
					expect.objectContaining({
						workingDay: 'Monday',
						openingHour: '09:00:00',
						closingHour: '17:00:00',
					}),
				]),
			}),
		);
	});

	const brandCatalogUrls = [
		BRANDS_URL,
		`${ENUMS_URL}/dufry-brands`,
		`${ENUMS_URL}/avolta-fb-brands`,
		`${ENUMS_URL}/external-fb-mono-brands`,
		`${ENUMS_URL}/external-fb-multi-brands`,
	];

	const brandFields = [
		[LOCATION_BRANDS.AVOLTA_BRAND, 'avoltaRetailBrand'],
		[LOCATION_BRANDS.AVOLTA_FB_BRAND, 'avoltaFbBrand'],
		[LOCATION_BRANDS.EXTERNAL_FB_MONOBRAND, 'externalFbMonobrand'],
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MONOBRAND, 'externalRetailMonobrand'],
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MULTIBRAND, 'externalRetailMultibrands'],
		[LOCATION_BRANDS.EXTERNAL_FB_MULTIBRAND, 'externalFbMultibrands'],
	] as const;

	it('does not request hidden brand catalogs on initialization', () => {
		fixture.destroy();
		fixture = TestBed.createComponent(SiteCreationWizardEnrichmentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();

		http.expectNone(request => brandCatalogUrls.includes(request.url));
		http.expectOne(CURRENCIES_URL).flush([]);
		flushLookups();
		expect(service.canSaveActiveStepDraft()).toBe(true);
	});

	it.each([
		[LOCATION_BRANDS.AVOLTA_BRAND, `${ENUMS_URL}/dufry-brands`, false],
		[LOCATION_BRANDS.AVOLTA_FB_BRAND, `${ENUMS_URL}/avolta-fb-brands`, false],
		[LOCATION_BRANDS.EXTERNAL_FB_MONOBRAND, `${ENUMS_URL}/external-fb-mono-brands`, false],
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MONOBRAND, BRANDS_URL, true],
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MULTIBRAND, BRANDS_URL, true],
		[LOCATION_BRANDS.EXTERNAL_FB_MULTIBRAND, `${ENUMS_URL}/external-fb-multi-brands`, true],
	])(
		'renders and requests only the selected %s field, then removes it when deselected',
		(brand, url, paged) => {
			component.enrichmentForm.controls.locationBrand.setValue(brand);
			fixture.detectChanges();

			const requests = http.match(request => brandCatalogUrls.includes(request.url));
			expect(requests).toHaveLength(1);
			expect(requests[0].request.url).toBe(url);
			if (!paged) {
				expect(service.canSaveActiveStepDraft()).toBe(false);
			}
			requests[0].flush(paged ? { content: [], totalElements: 0 } : []);
			fixture.detectChanges();
			expect(service.canSaveActiveStepDraft()).toBe(true);
			const fields = fixture.debugElement.queryAll(By.directive(FormField));
			for (const [label, name] of brandFields) {
				expect(fields.some(field => field.injector.get(FormField).label() === label)).toBe(
					label === brand,
				);
				expect(component.enrichmentForm.controls[name].enabled).toBe(label === brand);
			}

			component.enrichmentForm.controls.locationBrand.setValue(null);
			fixture.detectChanges();
			http.expectNone(request => brandCatalogUrls.includes(request.url));
			expect(component.avoltaRetailBrandOptions()).toEqual([]);
			expect(component.avoltaFbBrandOptions()).toEqual([]);
			expect(component.externalFbMonobrandOptions()).toEqual([]);
			const remainingFields = fixture.debugElement.queryAll(By.directive(FormField));
			for (const [label, name] of brandFields) {
				expect(remainingFields.some(field => field.injector.get(FormField).label() === label)).toBe(
					false,
				);
				expect(component.enrichmentForm.controls[name].disabled).toBe(true);
				expect(component.enrichmentForm.controls[name].value).toBeNull();
			}
			expect(service.canSaveActiveStepDraft()).toBe(true);
		},
	);

	it('does not request brand catalogs without a supported selection', () => {
		for (const brand of [null, LOCATION_BRANDS.NOT_APPLICABLE, 'UNKNOWN']) {
			component.enrichmentForm.controls.locationBrand.setValue(brand);
			fixture.detectChanges();
			http.expectNone(request => brandCatalogUrls.includes(request.url));
			expect(service.canSaveActiveStepDraft()).toBe(true);
		}
	});

	it.each([
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MONOBRAND, BRANDS_URL],
		[LOCATION_BRANDS.EXTERNAL_RETAIL_MULTIBRAND, BRANDS_URL],
		[LOCATION_BRANDS.EXTERNAL_FB_MULTIBRAND, `${ENUMS_URL}/external-fb-multi-brands`],
	])('cancels the paged catalog when %s becomes hidden', (brand, url) => {
		component.enrichmentForm.controls.locationBrand.setValue(brand);
		fixture.detectChanges();
		const request = http.expectOne(candidate => candidate.url === url);

		component.enrichmentForm.controls.locationBrand.setValue(null);
		fixture.detectChanges();
		expect(request.cancelled).toBe(true);
		http.expectNone(candidate => brandCatalogUrls.includes(candidate.url));
		expect(service.canSaveActiveStepDraft()).toBe(true);
	});

	it('cancels the hidden brand request and blocks drafts only until the visible lookup finishes', () => {
		expect(service.canSaveActiveStepDraft()).toBe(true);

		component.enrichmentForm.controls.locationBrand.setValue(LOCATION_BRANDS.AVOLTA_FB_BRAND);
		expect(service.canSaveActiveStepDraft()).toBe(false);
		fixture.detectChanges();
		const firstBrands = http.expectOne(request => request.url === `${ENUMS_URL}/avolta-fb-brands`);
		http.expectNone(request => request.url === `${ENUMS_URL}/external-fb-mono-brands`);
		component.enrichmentForm.controls.locationBrand.setValue(LOCATION_BRANDS.EXTERNAL_FB_MONOBRAND);
		fixture.detectChanges();
		expect(firstBrands.cancelled).toBe(true);
		const nextMonobrands = http.expectOne(
			request => request.url === `${ENUMS_URL}/external-fb-mono-brands`,
		);
		http.expectNone(request => request.url === `${ENUMS_URL}/avolta-fb-brands`);
		expect(service.canSaveActiveStepDraft()).toBe(false);
		nextMonobrands.flush([]);
		fixture.detectChanges();
		expect(service.canSaveActiveStepDraft()).toBe(true);
	});

	function setCountry(codes: Pick<CountryDTO, 'code' | 'codeIso' | 'codeAlternative'>): void {
		const country: CountryDTO = { id: 46, name: 'Chile', ...codes };
		const selection: CompanySelectionStepResult = {
			company: {
				id: 'company-1',
				code: 'CL01',
				name: 'Chilean Retail',
				group: 'Dufry',
				cfinCode: 'CF01',
				country: { id: country.id, code: country.code, name: country.name },
				region: { id: 1, code: 'LATAM', name: 'Latin America' },
				subregion: { id: 2, code: 'SA', name: 'South America' },
				cluster: { id: 3, code: 'CL', name: 'Chile' },
				businessUnit: { id: 4, code: 'RET', name: 'Retail' },
			},
			country,
			operation: { id: 5, name: 'Santiago' },
			branch: null,
			backOffice: null,
		};
		service.siteCreationRequest.set({ ...new SiteCreationRequest(), companySelection: selection });
	}

	function setClassificationContext(overrides: Partial<LocationClassificationStepResult> = {}): void {
		service.siteCreationRequest.set({
			...new SiteCreationRequest(),
			locationClassification: {
				siteType: 'AIRPORT',
				siteType2: 'AIRPORT_SHOP',
				businessType: 'RETAIL',
				businessTypeLevel2: null,
				salesType: null,
				globalName: 'Test location',
				hybridFlag: false,
				isFranchise: false,
				subcontractorEquity: false,
				profitCenterLayer: null,
				costCenterCategory: null,
				referenceSite: null,
				hybridType: null,
				channel: { id: 1, code: 'CHANNEL', description: 'Channel' },
				taxationType: null,
				shopType: null,
				shopGrade: null,
				supplyChainRegion: null,
				...overrides,
			},
		});
	}

	it('resolves applicable lookup DTOs and resets fields when their context changes', () => {
		const brand = { id: 3, code: 'BRAND', description: 'Brand' };
		const format = { id: 4, code: 'FORMAT', description: 'Format' };
		const concept = { id: 5, code: 'CONCEPT', description: 'Concept' };
		setClassificationContext({
			businessType: 'F&B',
			hybridFlag: true,
			siteType2: 'Kitchen',
			shopType: { id: 6, code: FOOD_AND_BEVERAGE },
		});
		const responses = {
			[`${ENUMS_URL}/dufry-brands`]: [brand],
			[BRANDS_URL]: { content: [brand] },
			[`${ENUMS_URL}/avolta-fb-brands`]: [brand],
			[`${ENUMS_URL}/service-formats`]: [format],
			[`${ENUMS_URL}/kitchen-concepts`]: [concept],
		};
		createComponent([], responses);
		component.enrichmentForm.controls.locationBrand.setValue(LOCATION_BRANDS.AVOLTA_BRAND);
		flushLookups(responses);
		component.enrichmentForm.patchValue({
			avoltaRetailBrand: 'BRAND',
			serviceFormat: 'FORMAT',
			kitchenConcept: 'CONCEPT',
		});
		fixture.detectChanges();

		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({
				avoltaRetailBrand: { id: brand.id, code: brand.code },
				serviceFormat: format,
				kitchenConcept: concept,
			}),
		);

		component.enrichmentForm.controls.locationBrand.setValue(LOCATION_BRANDS.AVOLTA_FB_BRAND);
		flushLookups(responses);
		component.enrichmentForm.controls.avoltaFbBrand.setValue('BRAND');
		fixture.detectChanges();
		expect(component.enrichmentForm.controls.avoltaRetailBrand.disabled).toBe(true);
		expect(component.enrichmentForm.controls.avoltaRetailBrand.value).toBeNull();
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({
				avoltaRetailBrand: null,
				avoltaFbBrand: { id: brand.id, code: brand.code },
			}),
		);

		setClassificationContext({ businessType: 'OTHER' });
		flushLookups();

		const controls = component.enrichmentForm.controls;
		expect(controls.locationBrand.value).toBeNull();
		for (const control of [controls.avoltaFbBrand, controls.serviceFormat, controls.kitchenConcept]) {
			expect(control.disabled).toBe(true);
			expect(control.value).toBeNull();
		}
		expect(controls.isMainShopWalkthrough.disabled).toBe(true);
		expect(controls.isMainShopWalkthrough.value).toBe(false);
	});

	it('takes the first matching available currency and preserves manual changes when country context changes', () => {
		setCountry({ code: 'US', codeIso: 'CHL', codeAlternative: 'CHL' });
		createComponent([chileanPeso, usDollar]);
		const control = component.enrichmentForm.controls.localSellingCurrency;
		expect(control.value).toBe('CLP');
		control.setValue('USD');
		setCountry({ code: 'CL', codeIso: 'CHL', codeAlternative: 'CHL' });
		fixture.detectChanges();
		expect(control.value).toBe('USD');
		control.setValue(null);
		control.markAsDirty();
		setCountry({ code: 'US', codeIso: 'USA', codeAlternative: 'USA' });
		fixture.detectChanges();
		expect(control.value).toBeNull();
	});

	it.each([
		{ field: 'numberOfPosDeployed', minimum: 0, maximum: 1000 },
		{ field: 'totalContractualSpace', minimum: 0, maximum: 9200 },
	] as const)('keeps $field optional and validates its original bounds', ({ field, minimum, maximum }) => {
		const control = component.enrichmentForm.controls[field];
		expect(control.valid).toBe(true);
		control.setValue(minimum - 1);
		expect(control.hasError('min')).toBe(true);
		control.setValue(minimum);
		expect(control.valid).toBe(true);
		control.setValue(maximum);
		expect(control.valid).toBe(true);
		control.setValue(maximum + 1);
		expect(control.hasError('max')).toBe(true);
		control.setValue(null);
		expect(control.valid).toBe(true);
	});

	it('maps and restores enrichment fields in the result', () => {
		createComponent([chileanPeso, usDollar]);
		component.enrichmentForm.patchValue({
			localSellingCurrency: 'USD',
			numberOfPosDeployed: 4,
			totalContractualSpace: 100.25,
			contractCode: 'CON-1',
			contractDescription: 'Contract description',
			landlordCode: 'LAND-1',
			landlordDescription: 'Landlord description',
		});
		fixture.detectChanges();
		const result = toEnrichmentStepResult(component.enrichmentForm.getRawValue(), {
			currencies: [chileanPeso, usDollar],
			avoltaRetailBrands: [],
			avoltaFbBrands: [],
			externalRetailMonobrands: [],
			externalFbMonobrands: [],
			externalRetailMultibrands: [],
			externalFbMultibrands: [],
			serviceFormats: [],
			kitchenConcepts: [],
		});
		expect(service.activeStepResult()).toEqual(result);
		expect(result).toEqual(
			expect.objectContaining({
				localSellingCurrency: usDollar,
				numberOfPosDeployed: 4,
				totalContractualSpace: 100.25,
				contractCode: 'CON-1',
				contractDescription: 'Contract description',
				landlordCode: 'LAND-1',
				landlordDescription: 'Landlord description',
			}),
		);
		expect(toEnrichmentFormValue(result)).toEqual(component.enrichmentForm.getRawValue());
		fixture.destroy();
		setCountry({ code: 'CL', codeIso: 'CHL', codeAlternative: 'CHL' });
		service.siteCreationRequest.set({
			...new SiteCreationRequest(),
			requestCode: 'REQ-7',
			companySelection: service.savedCompanySelection() ?? undefined,
			enrichment: { ...result, operationsGrouping: 'Saved group' },
		});
		createComponent([chileanPeso, usDollar]);
		expect(component.enrichmentForm.controls.localSellingCurrency.value).toBe('USD');
		expect(component.enrichmentForm.controls.numberOfPosDeployed.value).toBe(4);
		expect(component.enrichmentForm.controls.totalContractualSpace.value).toBe(100.25);
		expect(component.enrichmentForm.getRawValue()).toEqual(
			expect.objectContaining({
				contractCode: 'CON-1',
				contractDescription: 'Contract description',
				landlordCode: 'LAND-1',
				landlordDescription: 'Landlord description',
			}),
		);
		const operationsGroupingInput: HTMLInputElement = fixture.nativeElement.querySelector(
			'input[formControlName="operationsGrouping"]',
		);
		expect(operationsGroupingInput.getAttribute('aria-label')).toBe('Operations Grouping');
		expect(operationsGroupingInput.required).toBe(false);
		component.enrichmentForm.patchValue({
			contractCode: 'CON-2',
			landlordDescription: '',
			operationsGrouping: 'Requester group',
		});
		fixture.detectChanges();
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({
				contractCode: 'CON-2',
				landlordDescription: '',
				operationsGrouping: 'Requester group',
			}),
		);
		service.saveDraftSiteCreationRequest(SiteCreationWizardStepIndex.ENRICHMENT).subscribe();
		const draft = http.expectOne(request => request.url.endsWith('/requests/REQ-7/enrichment/draft'));
		expect(draft.request.body).toEqual(expect.objectContaining({ operationsGrouping: 'Requester group' }));
		draft.flush({ requestCode: 'REQ-7' });
	});

	it('allows continuing with an empty form', async () => {
		setClassificationContext();
		flushLookups();

		await fixture.whenStable();
		fixture.detectChanges();

		expect(component.enrichmentForm.pristine).toBe(true);
		expect(component.enrichmentForm.valid).toBe(true);
		expect(TestBed.inject(SiteCreationEditService).isActiveStepValid()).toBe(true);
	});
});
