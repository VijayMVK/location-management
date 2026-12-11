import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Datepicker } from '@avolta-ag/ng-library/components/form-field';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { CALENDAR_DATE_ADAPTER } from '@avolta-ag/ng-library/tokens';
import { AccountService } from 'app/core/services/account.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import dayjs from 'dayjs/esm';
import { SC_API_URL } from '../../../../services';
import { SiteCreationWizardStepIndex } from '../../constants';
import { environment } from 'src/environments/environment';
import {
	CompanySelectionStepResult,
	CountryDTO,
	IdCodeDescriptionDto,
	SiteCreationRequest,
	toOperationalScheduleDetailsFormValue,
	toOperationalScheduleDetailsStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { OPENED_SHOP_STATUS_CODE, PLANNED_SHOP_STATUS_CODE } from './operational-schedule.constants';
import {
	LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL,
	SC_API_LOCATION_STATUS_OPTIONS_URL,
} from './operational-schedule-details.service';
import { SiteCreationWizardOperationalScheduleDetailsComponent } from './site-creation-wizard-operational-schedule-details.component';

describe('SiteCreationWizardOperationalScheduleDetailsComponent', () => {
	let component: SiteCreationWizardOperationalScheduleDetailsComponent;
	let fixture: ComponentFixture<SiteCreationWizardOperationalScheduleDetailsComponent>;
	let service: SiteCreationEditService;
	let http: HttpTestingController;
	let request: SiteCreationRequest;
	let companySelection: CompanySelectionStepResult;
	let roles: string[];
	const chileanPeso = { id: 1, code: 'CLP', description: 'Chilean Peso' };
	const usDollar = { id: 2, code: 'USD', description: 'US Dollar' };
	const euro = { id: 3, code: 'EUR', description: 'Euro' };

	beforeEach(async () => {
		jest.useFakeTimers({
			doNotFake: [
				'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
				'setImmediate', 'clearImmediate', 'nextTick', 'queueMicrotask', 'performance', 'hrtime',
			],
		});
		jest.setSystemTime(new Date(2026, 10, 3, 12));
		roles = [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR];
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardOperationalScheduleDetailsComponent],
			providers: [
				SiteCreationEditService,
				{
					provide: AccountService,
					useValue: { hasAuthority: (authority: string) => roles.includes(authority) },
				},
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
			],
		}).compileComponents();

		service = TestBed.inject(SiteCreationEditService);
		http = TestBed.inject(HttpTestingController);
		request = new SiteCreationRequest();
		companySelection = {
			company: {
				id: 'company-1',
				code: 'CL01',
				name: 'Chilean Retail',
				group: 'Dufry',
				cfinCode: 'CF01',
				country: { id: 46, code: 'CL', name: 'Chile' },
				region: { id: 1, code: 'LATAM', name: 'Latin America' },
				subregion: { id: 2, code: 'SA', name: 'South America' },
				cluster: { id: 3, code: 'CL', name: 'Chile' },
				businessUnit: { id: 4, code: 'RET', name: 'Retail' },
			},
			country: { id: 46, name: 'Chile', code: 'CL', codeIso: 'CHL', codeAlternative: 'CHL' },
			operation: { id: 5, name: 'Santiago' },
			branch: null,
			backOffice: null,
		};
		request.companySelection = companySelection;
		service.siteCreationRequest.set(request);
		createComponent();
	});

	afterEach(() => {
		jest.useRealTimers();
		http.verify();
	});

	function createComponent(flushStatuses = true): void {
		fixture = TestBed.createComponent(SiteCreationWizardOperationalScheduleDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		if (!flushStatuses) {
			return;
		}
		const statuses = http.expectOne(SC_API_LOCATION_STATUS_OPTIONS_URL);
		expect(statuses.request.method).toBe('GET');
		statuses.flush([
			{ id: 1, code: OPENED_SHOP_STATUS_CODE, description: 'Open' },
			{ id: 2, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' },
			{ id: 3, code: 'Closed', description: 'Closed' },
		]);
		const reportingStatuses = http.expectOne(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL);
		expect(reportingStatuses.request.method).toBe('GET');
		reportingStatuses.flush([
			{ code: 'ACTIVE', description: 'Active' },
			{ code: 'INACTIVE', description: 'Inactive' },
		]);
	}

	function flushCurrencies(currencies: IdCodeDescriptionDto[] = [chileanPeso]): void {
		const lookup = http.expectOne(`${environment.serverApiUrl}api/sm/location-currencies`);
		expect(lookup.request.method).toBe('GET');
		lookup.flush(currencies);
		fixture.detectChanges();
	}

	it('should create', () => {
		flushCurrencies();
		expect(component).toBeTruthy();
	});

	it.each(['currencies', 'statuses'])(
		'preserves a reopened draft until both lookups load with %s arriving first',
		first => {
			flushCurrencies();
			fixture.destroy();
			request.operationalScheduleDetails = {
				reportingCurrency: chileanPeso,
				totalOperationalSpace: null,
				pex: null,
				locationStatus: { id: 2, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' },
				openingDate: null,
				projectedOpeningDate: '2026-11-10',
				reportingActiveStatus: 'ACTIVE',
			};
			service.siteCreationRequest.set({ ...request });
			const register = jest.spyOn(service, 'registerActiveStep');
			createComponent(false);
			expect(service.supportsActiveStepDraft()).toBe(true);
			expect(service.canSaveActiveStepDraft()).toBe(false);
			const flushStatuses = () =>
				http.expectOne(SC_API_LOCATION_STATUS_OPTIONS_URL).flush([
					{ id: 2, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' },
				]);
			if (first === 'currencies') {
				flushCurrencies();
			} else {
				flushStatuses();
			}
			expect(service.canSaveActiveStepDraft()).toBe(false);
			if (first === 'currencies') {
				flushStatuses();
			} else {
				flushCurrencies();
			}
			fixture.detectChanges();

			expect(service.canSaveActiveStepDraft()).toBe(true);
			expect(service.isActiveStepValid()).toBe(false);
			expect(register.mock.calls[0][0].getDraftResult?.()).toEqual(
				request.operationalScheduleDetails,
			);
			http.expectOne(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL).flush([]);
		},
	);

	it('allows incomplete drafts after successful empty lookup responses', () => {
		flushCurrencies();
		fixture.destroy();
		createComponent(false);
		expect(service.canSaveActiveStepDraft()).toBe(false);
		http.expectOne(SC_API_LOCATION_STATUS_OPTIONS_URL).flush([]);
		http.expectOne(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL).flush([]);
		flushCurrencies([]);
		expect(service.canSaveActiveStepDraft()).toBe(true);
		expect(service.isActiveStepValid()).toBe(false);
	});

	it('surfaces a failed lookup instead of treating it as an empty successful result', () => {
		flushCurrencies();
		fixture.destroy();
		createComponent(false);
		http.expectOne(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL).flush([]);
		flushCurrencies();
		expect(service.canSaveActiveStepDraft()).toBe(false);
		http.expectOne(SC_API_LOCATION_STATUS_OPTIONS_URL).flush('Unavailable', {
			status: 503,
			statusText: 'Service Unavailable',
		});

		expect(() => service.canSaveActiveStepDraft()).toThrow();
		fixture.destroy();
	});

	it('associates Total Operational Space with its visible label and accessible name', () => {
		flushCurrencies();
		const input = fixture.debugElement.query(By.css('input[formControlName="totalOperationalSpace"]'));
		const field = input.nativeElement.closest('av-form-field');
		const label = field.querySelector('label');

		expect(input.nativeElement.id).toBeTruthy();
		expect(label.htmlFor).toBe(input.nativeElement.id);
		expect(label.textContent).toContain('Total Operational Space');
		expect(input.nativeElement.getAttribute('aria-label')).toBe('Total Operational Space');
	});

	it.each([
		{ pex: true, expected: 'YES' },
		{ pex: false, expected: 'NO' },
		{ pex: null, expected: null },
	])('restores saved PEX $pex as $expected', ({ pex, expected }) => {
		flushCurrencies();
		const restored = toOperationalScheduleDetailsFormValue({
			reportingCurrency: null,
			totalOperationalSpace: null,
			pex,
			locationStatus: null,
			openingDate: null,
			projectedOpeningDate: null,
			reportingActiveStatus: 'ACTIVE',
		});

		expect(restored.pex).toBe(expected);
	});

	it('restricts Projected Opening Date to tomorrow onwards without restricting Opening Date', () => {
		flushCurrencies();
		component.operationalDetailsForm.controls.locationStatus.setValue(PLANNED_SHOP_STATUS_CODE);
		fixture.detectChanges();

		const projectedDatepicker = fixture.debugElement
			.query(By.css('[formControlName="projectedOpeningDate"]'))
			.injector.get(Datepicker);
		const openingDatepicker = fixture.debugElement
			.query(By.css('[formControlName="openingDate"]'))
			.injector.get(Datepicker);

		const expectedMinimum = dayjs.utc('2026-11-04');
		expect(projectedDatepicker.minSelectableDay()).toEqual(expectedMinimum);
		expect(projectedDatepicker.enableInput()).toBe(false);
		expect(openingDatepicker.minSelectableDay()).toBeNull();
	});

	it.each([
		{ date: '2026-11-02', valid: false },
		{ date: '2026-11-03', valid: false },
		{ date: '2026-11-04', valid: true },
		{ date: '2026-11-05', valid: true },
	])('validates projected $date against the fixed current day without changing it', ({ date, valid }) => {
		flushCurrencies();
		component.operationalDetailsForm.patchValue({
			totalOperationalSpace: 80,
			pex: 'YES',
			locationStatus: PLANNED_SHOP_STATUS_CODE,
			projectedOpeningDate: dayjs.utc(date),
		});
		fixture.detectChanges();

		const control = component.operationalDetailsForm.controls.projectedOpeningDate;
		expect(control.value?.format('YYYY-MM-DD')).toBe(date);
		expect(control.hasError('projectedOpeningDateNotFuture')).toBe(!valid);
		expect(component.operationalDetailsForm.valid).toBe(valid);
		expect(service.isActiveStepValid()).toBe(valid);
		expect(service.canSaveActiveStepDraft()).toBe(true);
	});

	it('shows an expired restored draft unchanged and prevents completion while allowing draft saving', () => {
		flushCurrencies();
		component.operationalDetailsForm.patchValue({
			totalOperationalSpace: 80,
			pex: 'YES',
			locationStatus: PLANNED_SHOP_STATUS_CODE,
			projectedOpeningDate: dayjs.utc('2026-11-04'),
		});
		expect(service.isActiveStepValid()).toBe(true);
		const saved = toOperationalScheduleDetailsStepResult(component.operationalDetailsForm.getRawValue(), {
			currencies: [chileanPeso],
			locationStatuses: [{ id: 2, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' }],
		});
		expect(saved).not.toBeNull();
		fixture.destroy();
		service.siteCreationRequest.set({ ...request, operationalScheduleDetails: saved! });
		jest.setSystemTime(new Date(2026, 10, 4, 12));
		const register = jest.spyOn(service, 'registerActiveStep');
		createComponent();
		flushCurrencies();

		const control = component.operationalDetailsForm.controls.projectedOpeningDate;
		expect(control.value?.format('YYYY-MM-DD')).toBe('2026-11-04');
		expect(control.touched).toBe(true);
		expect(control.hasError('projectedOpeningDateNotFuture')).toBe(true);
		expect(component.operationalDetailsForm.invalid).toBe(true);
		expect(service.activeStepResult()).toBeNull();
		expect(service.canSaveActiveStepDraft()).toBe(true);
		expect(register.mock.calls[0][0].getDraftResult?.()).toEqual(saved);
		const field = fixture.debugElement.query(By.css('[formControlName="projectedOpeningDate"]'));
		expect(field.nativeElement.closest('av-form-field').textContent)
			.toContain('Projected Opening Date must be tomorrow or later.');

		control.setValue(dayjs.utc('2026-11-05'));
		expect(service.isActiveStepValid()).toBe(true);
	});

	it.each([OPENED_SHOP_STATUS_CODE, PLANNED_SHOP_STATUS_CODE])(
		'keeps calendar day 6 when saving and reopening a %s draft through the API',
		status => {
			flushCurrencies();
			jest.setSystemTime(new Date(2026, 10, 5, 12));
			request.requestCode = 'REQ-DATE';
			service.siteCreationRequest.set({ ...request });
			component.operationalDetailsForm.controls.locationStatus.setValue(status);
			fixture.detectChanges();
			const name = status === OPENED_SHOP_STATUS_CODE ? 'openingDate' : 'projectedOpeningDate';
			const adapter = TestBed.inject(CALENDAR_DATE_ADAPTER);
			const selectedDate = adapter.parseFromApi('2026-11-06');
			const picker = fixture.debugElement.query(By.css(`[formControlName="${name}"]`)).injector.get(Datepicker);
			picker.onSelectionChange(selectedDate);
			fixture.detectChanges();
			service.saveDraftSiteCreationRequest(SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS).subscribe();
			const save = http.expectOne(`${SC_API_URL}requests/REQ-DATE/operational-schedule-details/draft`);
			expect(save.request.body[name]).toBe('2026-11-06');
			const draft = save.request.body;
			save.flush({ requestCode: 'REQ-DATE' });
			fixture.destroy();
			service.loadSiteCreationRequestData('REQ-DATE').subscribe();
			http.expectOne(`${SC_API_URL}requests/REQ-DATE`).flush({
				requestCode: 'REQ-DATE',
				wizardSteps: [],
				companySelection,
				operationalScheduleDetails: draft,
			});
			createComponent();
			flushCurrencies();

			const restored = component.operationalDetailsForm.controls[name].value;
			expect(adapter.format(restored, 'YYYY-MM-DD')).toBe('2026-11-06');
			const reopenedPicker = fixture.debugElement.query(By.css(`[formControlName="${name}"]`)).injector.get(Datepicker);
			expect(reopenedPicker.displayValue()).toContain('06');
		},
	);

	it('uses stubbed PEX options and maps reporting active status options from the API', async () => {
		flushCurrencies();
		await fixture.whenStable();
		fixture.detectChanges();

		expect(component.pexOptions()).toEqual([
			{ key: 'NO', label: 'No' },
			{ key: 'YES', label: 'Yes' },
		]);
		expect(component.reportingActiveStatusOptions()).toEqual([
			{ key: 'ACTIVE', label: 'Active' },
			{ key: 'INACTIVE', label: 'Inactive' },
		]);
	});

	it.each([
		[USER_ROLE_TYPES.LOCATION_CONTRIBUTOR],
		[USER_ROLE_TYPES.LOCATION_MANAGER],
		[USER_ROLE_TYPES.LOCATION_GUEST],
		[],
	])('defaults Reporting Active Status to ACTIVE and disables it for roles %j', (...userRoles) => {
		flushCurrencies();
		fixture.destroy();
		roles = userRoles;
		createComponent();
		flushCurrencies();

		const control = component.operationalDetailsForm.controls.reportingActiveStatus;
		expect(control.value).toBe('ACTIVE');
		expect(control.disabled).toBe(true);
		expect(component.operationalDetailsForm.getRawValue().reportingActiveStatus).toBe('ACTIVE');
		expect(component.operationalDetailsForm.value.reportingActiveStatus).toBeUndefined();
	});

	it.each([
		[USER_ROLE_TYPES.LOCATION_SUPERVISOR],
		[USER_ROLE_TYPES.LOCATION_CONTRIBUTOR, USER_ROLE_TYPES.LOCATION_SUPERVISOR],
	])('allows supervisors with roles %j to change Reporting Active Status', (...userRoles) => {
		flushCurrencies();
		fixture.destroy();
		roles = userRoles;
		createComponent();
		flushCurrencies();

		const control = component.operationalDetailsForm.controls.reportingActiveStatus;
		expect(control.enabled).toBe(true);
		expect(control.value).toBe('ACTIVE');
		control.setValue(null);
		expect(control.hasError('required')).toBe(true);
		component.operationalDetailsForm.patchValue({
			totalOperationalSpace: 80,
			pex: 'YES',
			locationStatus: OPENED_SHOP_STATUS_CODE,
			openingDate: dayjs.utc('2026-11-04'),
			reportingActiveStatus: 'INACTIVE',
		});
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({ reportingActiveStatus: 'INACTIVE' }),
		);
	});

	it('preserves a saved Reporting Active Status when a contributor revisits the step', () => {
		flushCurrencies();
		fixture.destroy();
		request.operationalScheduleDetails = {
			reportingCurrency: chileanPeso,
			totalOperationalSpace: 80,
			pex: true,
			locationStatus: { id: 1, code: OPENED_SHOP_STATUS_CODE, description: 'Open' },
			openingDate: '2026-11-04',
			projectedOpeningDate: null,
			reportingActiveStatus: 'INACTIVE',
		};
		service.siteCreationRequest.set({ ...request });
		createComponent();
		flushCurrencies();

		const control = component.operationalDetailsForm.controls.reportingActiveStatus;
		expect(control.disabled).toBe(true);
		expect(control.value).toBe('INACTIVE');
		expect(service.activeStepResult()).toEqual(
			expect.objectContaining({ reportingActiveStatus: 'INACTIVE' }),
		);
	});

	it('requires Reporting Currency in its own form control', () => {
		flushCurrencies();
		const reportingCurrency = component.operationalDetailsForm.controls.reportingCurrency;
		expect(reportingCurrency.hasValidator(Validators.required)).toBe(true);
	});

	it('sorts displayed currency codes without changing the country default', () => {
		flushCurrencies([usDollar, chileanPeso]);

		expect(component.reportingCurrencyOptions().map(option => option.key)).toEqual(['CLP', 'USD']);
		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe('CLP');
	});

	it('registers a DTO-shaped draft independently of form completion', () => {
		flushCurrencies();
		fixture.destroy();
		const register = jest.spyOn(service, 'registerActiveStep');
		createComponent();
		flushCurrencies();
		component.operationalDetailsForm.patchValue({
			reportingCurrency: 'CLP',
			pex: 'NO',
			locationStatus: PLANNED_SHOP_STATUS_CODE,
		});
		const draft = register.mock.calls[0][0].getDraftResult?.();
		expect(draft).toEqual({
			reportingCurrency: chileanPeso,
			totalOperationalSpace: null,
			pex: false,
			locationStatus: { id: 2, code: PLANNED_SHOP_STATUS_CODE, description: 'Planned' },
			openingDate: null,
			projectedOpeningDate: null,
			reportingActiveStatus: 'ACTIVE',
		});
		expect(service.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
	});

	it('does not allow completion with valid form values that cannot resolve to lookup DTOs', () => {
		flushCurrencies();
		component.operationalDetailsForm.patchValue({
			reportingCurrency: 'UNKNOWN',
			totalOperationalSpace: 80,
			pex: 'YES',
			locationStatus: 'UNKNOWN',
		});
		expect(component.operationalDetailsForm.valid).toBe(true);
		expect(service.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
	});

	it.each<Pick<CountryDTO, 'code' | 'codeIso' | 'codeAlternative'>>([
		{ code: 'CL', codeIso: 'UNKNOWN', codeAlternative: 'UNKNOWN' },
		{ code: 'UNKNOWN', codeIso: 'CHL', codeAlternative: 'UNKNOWN' },
		{ code: 'UNKNOWN', codeIso: 'UNKNOWN', codeAlternative: 'CHL' },
	])('defaults Reporting Currency when any country code matches: %j', codes => {
		service.siteCreationRequest.set({
			...request,
			companySelection: {
				...companySelection,
				country: { ...companySelection.country, ...codes },
			},
		});
		fixture.detectChanges();
		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBeNull();

		flushCurrencies([usDollar, chileanPeso]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe('CLP');
	});

	it.each([true, false])('defaults German Reporting Currency to EUR only when available: %s', available => {
		service.siteCreationRequest.set({
			...request,
			companySelection: {
				...companySelection,
				country: { ...companySelection.country, code: 'DE', codeIso: 'DEU', codeAlternative: 'DEU' },
			},
		});
		const historicalCurrency = { id: 4, code: 'DEM', description: 'Deutsche Mark' };
		flushCurrencies(available ? [historicalCurrency, euro] : [historicalCurrency]);

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe(available ? 'EUR' : null);
		expect(component.reportingCurrencyOptions()).toContainEqual(
			expect.objectContaining({ key: 'DEM' }),
		);
		expect(component.operationalDetailsForm.pristine).toBe(true);
	});

	it.each([
		{ code: 'UNKNOWN', codeIso: 'UNKNOWN', codeAlternative: 'UNKNOWN' },
		{ code: '', codeIso: '', codeAlternative: '' },
	])('leaves Reporting Currency unselected when there is no non-empty match: %j', codes => {
		service.siteCreationRequest.set({
			...request,
			companySelection: {
				...companySelection,
				country: { ...companySelection.country, ...codes },
			},
		});
		flushCurrencies([chileanPeso, { id: 4, code: 'VOID', description: 'Void' }]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBeNull();
	});

	it('takes the first matching available currency even when another country code matches later', () => {
		service.siteCreationRequest.set({
			...request,
			companySelection: {
				...companySelection,
				country: { ...companySelection.country, code: 'US' },
			},
		});
		flushCurrencies([chileanPeso, usDollar]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe('CLP');
	});

	it('does not select a mapped currency that is absent from the available options', () => {
		flushCurrencies([usDollar, euro]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBeNull();
	});

	it('preserves a selection made before currencies arrive', () => {
		component.operationalDetailsForm.controls.reportingCurrency.setValue('EUR');
		flushCurrencies([chileanPeso, usDollar, euro]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe('EUR');
	});

	it('preserves saved Reporting Currency when lookup data arrives', () => {
		flushCurrencies();
		fixture.destroy();
		request.operationalScheduleDetails = {
			reportingCurrency: euro,
			totalOperationalSpace: 80,
			pex: true,
			locationStatus: { id: 1, code: OPENED_SHOP_STATUS_CODE, description: 'Open' },
			openingDate: '2026-01-01',
			projectedOpeningDate: null,
			reportingActiveStatus: 'ACTIVE',
		};
		service.siteCreationRequest.set({ ...request });
		createComponent();
		flushCurrencies([chileanPeso, usDollar, euro]);
		fixture.detectChanges();

		expect(component.operationalDetailsForm.controls.reportingCurrency.value).toBe('EUR');
	});

	it('does not overwrite a manually cleared field when the country changes', () => {
		flushCurrencies([chileanPeso, usDollar, euro]);
		fixture.detectChanges();
		const reportingCurrency = component.operationalDetailsForm.controls.reportingCurrency;
		reportingCurrency.setValue(null);
		reportingCurrency.markAsDirty();

		service.siteCreationRequest.set({
			...request,
			companySelection: {
				...companySelection,
				country: { ...companySelection.country, code: 'US', codeIso: 'USA', codeAlternative: 'USA' },
			},
		});
		fixture.detectChanges();

		expect(reportingCurrency.value).toBeNull();
	});

	it('completes Step 5 without fields moved to enrichment and omits them from the result', () => {
		flushCurrencies();
		component.operationalDetailsForm.patchValue({
			reportingCurrency: 'CLP',
			totalOperationalSpace: 80,
			pex: 'YES',
			locationStatus: OPENED_SHOP_STATUS_CODE,
			openingDate: dayjs.utc('2026-01-01'),
		});
		expect(component.operationalDetailsForm.valid).toBe(true);
		const raw = component.operationalDetailsForm.getRawValue();
		expect(service.isActiveStepValid()).toBe(true);
		const result = service.activeStepResult();
		expect(result).toEqual({
			reportingCurrency: chileanPeso,
			totalOperationalSpace: 80,
			pex: true,
			locationStatus: { id: 1, code: OPENED_SHOP_STATUS_CODE, description: 'Open' },
			openingDate: '2026-01-01',
			projectedOpeningDate: null,
			reportingActiveStatus: 'ACTIVE',
		});
		expect(raw).not.toHaveProperty('localSellingCurrency');
		expect(raw).not.toHaveProperty('totalContractualSpace');
		expect(raw).not.toHaveProperty('numberOfPosDeployed');
		expect(result).not.toHaveProperty('localSellingCurrency');
		expect(result).not.toHaveProperty('totalContractualSpace');
		expect(result).not.toHaveProperty('numberOfPosDeployed');
	});

	it('places status fields on the left and both dates on the right in order', () => {
		flushCurrencies();
		const columns = fixture.debugElement.queryAll(
			By.css('av-fieldset[title="Initial location status"] .classification-fields__column'),
		);
		expect(columns[0].query(By.css('[formControlName="locationStatus"]'))).not.toBeNull();
		expect(columns[0].query(By.css('[formControlName="reportingActiveStatus"]'))).not.toBeNull();
		expect(
			columns[1]
				.queryAll(By.css('av-datepicker'))
				.map(date => date.nativeElement.getAttribute('formControlName')),
		).toEqual(['openingDate', 'projectedOpeningDate']);
	});

	it.each([
		{ status: OPENED_SHOP_STATUS_CODE, active: 'openingDate', inactive: 'projectedOpeningDate' },
		{ status: PLANNED_SHOP_STATUS_CODE, active: 'projectedOpeningDate', inactive: 'openingDate' },
	] as const)(
		'requires only $active for status $status and includes both dates in the save payload',
		({ status, active, inactive }) => {
			flushCurrencies();
			const controls = component.operationalDetailsForm.controls;
			component.operationalDetailsForm.patchValue({
				reportingCurrency: 'CLP',
				totalOperationalSpace: 80,
				pex: 'YES',
				locationStatus: status,
			});
			fixture.detectChanges();
			expect(controls[active].enabled).toBe(true);
			expect(controls[active].hasValidator(Validators.required)).toBe(true);
			expect(controls[active].hasError('required')).toBe(true);
			expect(controls[inactive].disabled).toBe(true);
			expect(controls[inactive].hasValidator(Validators.required)).toBe(false);
			const activeDate = fixture.debugElement.query(By.css(`[formControlName="${active}"]`));
			const inactiveDate = fixture.debugElement.query(By.css(`[formControlName="${inactive}"]`));
			expect(activeDate.nativeElement.closest('av-form-field').hasAttribute('required')).toBe(true);
			expect(inactiveDate.nativeElement.closest('av-form-field').hasAttribute('required')).toBe(false);
			expect(service.isActiveStepValid()).toBe(false);
			expect(service.activeStepResult()).toBeNull();
			controls[active].setValue(dayjs.utc('2026-11-04'));
			fixture.detectChanges();
			expect(service.isActiveStepValid()).toBe(true);
			expect(service.activeStepResult()).toEqual(
				expect.objectContaining({
					[active]: '2026-11-04',
					[inactive]: null,
				}),
			);
		},
	);

	it('clears and disables inapplicable dates when switching between Open, Planned and other statuses', () => {
		flushCurrencies();
		const { locationStatus, openingDate, projectedOpeningDate } =
			component.operationalDetailsForm.controls;
		expect(openingDate.disabled).toBe(true);
		expect(projectedOpeningDate.disabled).toBe(true);
		locationStatus.setValue(OPENED_SHOP_STATUS_CODE);
		openingDate.setValue(dayjs.utc('2026-11-04'));
		locationStatus.setValue(PLANNED_SHOP_STATUS_CODE);
		expect(openingDate.disabled).toBe(true);
		expect(openingDate.value).toBeNull();
		expect(projectedOpeningDate.hasError('required')).toBe(true);
		projectedOpeningDate.setValue(dayjs.utc('2026-12-04'));
		locationStatus.setValue('Closed');
		expect(openingDate.disabled).toBe(true);
		expect(projectedOpeningDate.disabled).toBe(true);
		expect(projectedOpeningDate.value).toBeNull();
		expect(openingDate.hasValidator(Validators.required)).toBe(false);
		expect(projectedOpeningDate.hasValidator(Validators.required)).toBe(false);
	});

	it.each([OPENED_SHOP_STATUS_CODE, PLANNED_SHOP_STATUS_CODE])(
		'restores the applicable saved LocalDate for %s without a timezone shift',
		status => {
			flushCurrencies();
			fixture.destroy();
			request.operationalScheduleDetails = {
				reportingCurrency: chileanPeso,
				totalOperationalSpace: 80,
				pex: true,
				locationStatus: { id: 1, code: status, description: status },
				openingDate: status === OPENED_SHOP_STATUS_CODE ? '2026-11-04' : null,
				projectedOpeningDate: status === PLANNED_SHOP_STATUS_CODE ? '2026-11-04' : null,
				reportingActiveStatus: 'ACTIVE',
			};
			service.siteCreationRequest.set({ ...request });
			const register = jest.spyOn(service, 'registerActiveStep');
			createComponent();
			flushCurrencies();
			const { openingDate, projectedOpeningDate } = component.operationalDetailsForm.controls;
			const active = status === OPENED_SHOP_STATUS_CODE ? openingDate : projectedOpeningDate;
			const inactive = status === OPENED_SHOP_STATUS_CODE ? projectedOpeningDate : openingDate;
			expect(active.enabled).toBe(true);
			expect(active.value).toEqual(dayjs.utc('2026-11-04'));
			expect(inactive.disabled).toBe(true);
			expect(inactive.value).toBeNull();
			expect(register.mock.calls[0][0].getDraftResult?.()).toEqual(
				expect.objectContaining({
					openingDate: status === OPENED_SHOP_STATUS_CODE ? '2026-11-04' : null,
					projectedOpeningDate: status === PLANNED_SHOP_STATUS_CODE ? '2026-11-04' : null,
				}),
			);
		},
	);
});
