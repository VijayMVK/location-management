import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SC_API_URL } from 'app/core/features/site-creation/services/site-creation.service';
import { CompanySelectionStepResult } from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { CompanySelectionGridComponent } from './company-selection-grid/company-selection-grid.component';
import { CompaniesResponseDTO } from './company-selection-grid/models/companies-response.model';
import { CompanyTableSelectFieldComponent } from './company-table-select-field/company-table-select-field.component';
import {
	LM_API_CLUSTER_COUNTRIES_URL,
	SiteCreationWizardCompanySelectionDataService,
} from './site-creation-wizard-company-selection-data.service';
import { SiteCreationWizardCompanySelectionComponent } from './site-creation-wizard-company-selection.component';

describe('SiteCreationWizardCompanySelectionComponent', () => {
	let component: SiteCreationWizardCompanySelectionComponent;
	let fixture: ComponentFixture<SiteCreationWizardCompanySelectionComponent>;
	const resizeObserverDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');

	beforeAll(() => {
		Object.defineProperty(globalThis, 'ResizeObserver', {
			configurable: true,
			value: jest.fn().mockImplementation(() => ({
				observe: jest.fn(),
				unobserve: jest.fn(),
				disconnect: jest.fn(),
			})),
		});
	});

	afterAll(() => {
		if (resizeObserverDescriptor) {
			Object.defineProperty(globalThis, 'ResizeObserver', resizeObserverDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'ResizeObserver');
		}
	});

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardCompanySelectionComponent],
			providers: [
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				SiteCreationWizardCompanySelectionDataService,
				SiteCreationEditService,
				provideHttpClient(),
				provideHttpClientTesting(),
			],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationWizardCompanySelectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	describe('with companies loaded', () => {
		let httpTestingController: HttpTestingController;
		let companyField: CompanyTableSelectFieldComponent;
		let grid: CompanySelectionGridComponent;
		let confirmButton: DebugElement;
		let scrollIntoView: jest.Mock;
		let initialFormValue: ReturnType<typeof component.selectionForm.getRawValue>;
		let response: CompaniesResponseDTO;

		beforeEach(() => {
			httpTestingController = TestBed.inject(HttpTestingController);
			companyField = fixture.debugElement.query(By.directive(CompanyTableSelectFieldComponent))
				.componentInstance as CompanyTableSelectFieldComponent;
			grid = fixture.debugElement.query(By.directive(CompanySelectionGridComponent))
				.componentInstance as CompanySelectionGridComponent;
			confirmButton = fixture.debugElement.query(By.css('av-button[label="Confirm company"]'));
			scrollIntoView = jest.fn();
			confirmButton.nativeElement.scrollIntoView = scrollIntoView;
			initialFormValue = component.selectionForm.getRawValue();
			response = {
				content: [
					{
						id: 'company-1',
						code: 'CH01',
						name: 'Swiss Retail',
						group: 'Dufry',
						cfinCode: 'CF01',
						region: { id: 1, code: 'EUR', name: 'Europe' },
						country: { id: 101, code: 'CH', name: 'Switzerland' },
						cluster: { id: 21, code: 'ALP', name: 'Alpine' },
						businessUnit: { id: 31, code: 'RET', name: 'Retail' },
					},
					{
						id: 'company-2',
						code: 'IT01',
						name: 'Italian Retail',
						group: 'Dufry',
						cfinCode: 'CF02',
						region: { id: 1, code: 'EUR', name: 'Europe' },
						subregion: { id: 12, code: 'SE', name: 'Southern Europe' },
						country: { id: 102, code: 'IT', name: 'Italy' },
						cluster: { id: 22, code: 'MED', name: 'Mediterranean' },
						businessUnit: { id: 31, code: 'RET', name: 'Retail' },
					},
				],
				filters: {
					subregions: [{ id: 12, code: 'SE', name: 'Southern Europe' }],
					countries: [
						{ id: 101, code: 'CH', name: 'Switzerland' },
						{ id: 102, code: 'IT', name: 'Italy' },
					],
				},
				totalPages: 1,
				totalElements: 2,
				last: true,
				first: true,
				numberOfElements: 2,
				size: 10,
				number: 0,
				empty: false,
			};

			grid.onLazyLoad({
				pageIndex: 0,
				pageSize: 10,
				sorting: null,
				filters: [],
				groupBy: [],
			});
			fixture.detectChanges();

			const request = httpTestingController.expectOne(
				candidate => candidate.url === `${SC_API_URL}companies`,
			);
			expect(request.request.method).toBe('GET');
			expect(request.request.params.get('page')).toBe('0');
			expect(request.request.params.get('size')).toBe('10');
			expect(request.request.params.getAll('sort')).toEqual([
				'subregion.code,asc',
				'country.code,asc',
				'code,asc',
			]);
			expect(grid.loading()).toBe(true);
			request.flush(response);
			fixture.detectChanges();
		});

		afterEach(() => {
			httpTestingController.verify();
		});

		it('passes the companies response to the grid, maps its rows and selects a candidate without confirming it', () => {
			expect(companyField.companiesPage()).toEqual(response);
			expect(grid.companiesPage()).toBe(companyField.companiesPage());
			expect(grid.rows()).toEqual([
				{
					id: 'company-1',
					company: 'CH01 - Swiss Retail',
					subregionName: '',
					countryName: 'CH - Switzerland',
				},
				{
					id: 'company-2',
					company: 'IT01 - Italian Retail',
					subregionName: 'SE - Southern Europe',
					countryName: 'IT - Italy',
				},
			]);
			expect(grid.totalRecords()).toBe(2);
			expect(grid.pageIndex()).toBe(0);
			expect(grid.loading()).toBe(false);
			expect(grid.selectedCompanyId()).toBeNull();
			expect(confirmButton.componentInstance.disabled()).toBe(true);

			grid.selectRow(grid.rows()[1]);
			fixture.detectChanges();

			expect(companyField.candidateValue()).toBe(companyField.companiesPage()!.content[1]);
			expect(grid.selectedCompanyId()).toBe('company-2');
			expect(confirmButton.componentInstance.disabled()).toBe(false);
			expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
			expect(component.confirmedCompany()).toBeNull();
			expect(component.selectionForm.getRawValue()).toEqual(initialFormValue);
		});

		it('confirms the candidate, resets dependent selections and loads its company context', () => {
			grid.selectRow(grid.rows()[1]);
			fixture.detectChanges();
			const candidate = companyField.candidateValue()!;
			component.selectionForm.patchValue(
				{ company: 'company-1', country: 101, operation: 41, branch: 51, backOffice: 61 },
				{ emitEvent: false },
			);
			component.selectionForm.markAsDirty();
			component.selectionForm.markAsTouched();

			confirmButton.nativeElement.click();

			expect(component.confirmedCompany()).toBe(candidate);
			expect(component.selectionForm.getRawValue()).toEqual({
				company: candidate.id,
				country: candidate.country.id,
				operation: null,
				branch: null,
				backOffice: null,
			});
			expect(component.selectionForm.pristine).toBe(true);
			expect(component.selectionForm.untouched).toBe(true);
			fixture.detectChanges();

			expect(fixture.debugElement.query(By.directive(CompanySelectionGridComponent))).toBeNull();
			expect(fixture.debugElement.query(By.css('av-button[label="Confirm company"]'))).toBeNull();
			expect(
				fixture.debugElement.query(By.css('.confirmed-company__label')).nativeElement.textContent,
			).toContain('IT01 - Italian Retail');
			expect(fixture.debugElement.query(By.css('av-button[label="Change company"]'))).not.toBeNull();
			expect(component.selectionForm.controls.branch.enabled).toBe(true);
			expect(component.selectionForm.controls.branch.hasValidator(Validators.required)).toBe(true);
			expect(component.selectionForm.controls.backOffice.enabled).toBe(true);
			expect(component.selectionForm.controls.backOffice.hasValidator(Validators.required)).toBe(true);
			const context = fixture.debugElement.query(By.css('.derived-fields')).nativeElement.textContent;
			expect(context).toContain(candidate.region.name);
			expect(context).toContain(candidate.subregion.name);
			expect(context).toContain(candidate.businessUnit.name);

			const countriesRequest = httpTestingController.expectOne(request =>
				request.url.endsWith(LM_API_CLUSTER_COUNTRIES_URL),
			);
			expect(countriesRequest.request.method).toBe('GET');
			expect(countriesRequest.request.params.get('clusterId')).toBe(String(candidate.cluster.id));
			countriesRequest.flush([candidate.country]);
			fixture.detectChanges();

			expect(component.locationCountryOptions()).toEqual([
				{ key: candidate.country.id, label: `${candidate.country.code} - ${candidate.country.name}` },
			]);
			const operationsRequest = httpTestingController.expectOne(request =>
				request.url.endsWith('/location-operations-by-country'),
			);
			expect(operationsRequest.request.params.get('countryId')).toBe(String(candidate.country.id));
			operationsRequest.flush([]);
			const branchesRequest = httpTestingController.expectOne(request =>
				request.url.endsWith('/branch-location'),
			);
			expect(branchesRequest.request.params.get('companyCode')).toBe(candidate.code);
			expect(branchesRequest.request.params.get('countryId')).toBe(String(candidate.country.id));
			branchesRequest.flush([]);
			fixture.detectChanges();

			expect(component.selectionForm.invalid).toBe(true);
			expect(TestBed.inject(SiteCreationEditService).isActiveStepValid()).toBe(false);
			expect(TestBed.inject(SiteCreationEditService).activeStepResult()).toBeNull();
		});
	});

	describe('with a saved company selection', () => {
		let savedCompanySelection: CompanySelectionStepResult;
		let prepopulatedFixture: ComponentFixture<SiteCreationWizardCompanySelectionComponent>;
		let prepopulatedComponent: SiteCreationWizardCompanySelectionComponent;

		beforeEach(() => {
			fixture.destroy();
			const httpTestingController = TestBed.inject(HttpTestingController);
			savedCompanySelection = {
				company: {
					id: 'company-1',
					code: 'CH01',
					name: 'Swiss Retail',
					group: 'Dufry',
					region: { id: 1, code: 'EUR', name: 'Europe' },
					subregion: { id: 11, code: 'CE', name: 'Central Europe' },
					country: { id: 101, code: 'CH', name: 'Switzerland' },
					cluster: { id: 21, code: 'ALP', name: 'Alpine' },
					cfinCode: 'CF01',
					businessUnit: { id: 31, code: 'RET', name: 'Retail' },
				},
				country: { id: 101, name: 'Switzerland', code: 'CH', codeIso: 'CHE', codeAlternative: 'CHE' },
				operation: { id: 41, name: 'Zurich Airport' },
				branch: { id: 51, name: 'Zurich Branch' },
				backOffice: { id: 61, name: 'Basel Back-Office' },
			};

			TestBed.inject(SiteCreationEditService).loadSiteCreationRequestData('REQ-1').subscribe();
			const request = httpTestingController.expectOne(`${SC_API_URL}requests/REQ-1`);
			expect(request.request.method).toBe('GET');
			request.flush({
				requestId: 1,
				requestCode: 'REQ-1',
				wizardSteps: [],
				companySelection: savedCompanySelection,
			});

			prepopulatedFixture = TestBed.createComponent(SiteCreationWizardCompanySelectionComponent);
			prepopulatedComponent = prepopulatedFixture.componentInstance;
		});

		it('prepopulates the form and confirmed company from the loaded site creation request', () => {
			expect(prepopulatedComponent.confirmedCompany()).toEqual(savedCompanySelection.company);
			expect(prepopulatedComponent.selectionForm.getRawValue()).toEqual({
				company: 'company-1',
				country: 101,
				operation: 41,
				branch: 51,
				backOffice: 61,
			});
		});

		it('clears and disables Branch and Back-Office for non-Dufry groups', () => {
			const http = TestBed.inject(HttpTestingController);
			const service = TestBed.inject(SiteCreationEditService);
			savedCompanySelection = {
				...savedCompanySelection,
				company: { ...savedCompanySelection.company, group: 'Autogrill' },
			};
			prepopulatedComponent.confirmedCompany.set(savedCompanySelection.company);
			prepopulatedFixture.detectChanges();

			expect(prepopulatedComponent.selectionForm.controls.branch.disabled).toBe(true);
			expect(prepopulatedComponent.selectionForm.controls.backOffice.disabled).toBe(true);
			expect(prepopulatedComponent.selectionForm.controls.branch.value).toBeNull();
			expect(prepopulatedComponent.selectionForm.controls.backOffice.value).toBeNull();
			expect(prepopulatedComponent.selectionForm.controls.branch.hasValidator(Validators.required)).toBe(
				false,
			);
			expect(
				prepopulatedComponent.selectionForm.controls.backOffice.hasValidator(Validators.required),
			).toBe(false);
			expect(prepopulatedComponent.branchOptions()).toEqual([]);
			expect(prepopulatedComponent.backOfficeOptions()).toEqual([]);

			const country = { ...savedCompanySelection.country, code: 'CH' };
			const operation = { ...savedCompanySelection.operation, code: 'ZRH' };
			http.expectOne(request => request.url.endsWith(LM_API_CLUSTER_COUNTRIES_URL)).flush([
				country,
			]);
			prepopulatedFixture.detectChanges();

			http.expectOne(request => request.url.endsWith('/location-operations-by-country')).flush([
				operation,
			]);
			prepopulatedFixture.detectChanges();

			expect(prepopulatedComponent.locationCountryOptions()).toEqual([
				{ key: 101, label: 'CH - Switzerland' },
			]);
			expect(prepopulatedComponent.operationOptions()).toEqual([
				{ key: 41, label: 'ZRH - Zurich Airport' },
			]);
			expect(prepopulatedComponent.selectionForm.valid).toBe(true);
			expect(service.isActiveStepValid()).toBe(true);
			expect(service.activeStepResult()).toEqual({
				...savedCompanySelection,
				country,
				operation,
				branch: null,
				backOffice: null,
			});
			http.verify({ ignoreCancelled: true });
		});

		it('clears the confirmed company and the whole selection when the company is changed', () => {
			prepopulatedFixture.detectChanges();
			prepopulatedFixture.detectChanges();
			const changeButton = prepopulatedFixture.debugElement.query(
				By.css('av-button[label="Change company"]'),
			);
			expect(changeButton).not.toBeNull();

			changeButton.nativeElement.click();
			prepopulatedFixture.detectChanges();

			expect(prepopulatedComponent.confirmedCompany()).toBeNull();
			const companyField = prepopulatedFixture.debugElement.query(
				By.directive(CompanyTableSelectFieldComponent),
			).componentInstance as CompanyTableSelectFieldComponent;
			expect(companyField.candidateValue()).toBeNull();
			expect(
				prepopulatedFixture.debugElement
					.query(By.css('av-button[label="Confirm company"]'))
					.componentInstance.disabled(),
			).toBe(true);
			expect(prepopulatedComponent.selectionForm.getRawValue()).toEqual({
				company: null,
				country: null,
				operation: null,
				branch: null,
				backOffice: null,
			});
			expect(prepopulatedComponent.selectionForm.pristine).toBe(true);
			expect(prepopulatedComponent.selectionForm.invalid).toBe(true);
			expect(prepopulatedComponent.locationCountryOptions()).toEqual([]);
			expect(
				prepopulatedFixture.debugElement.query(By.directive(CompanySelectionGridComponent)),
			).not.toBeNull();
			expect(
				prepopulatedFixture.debugElement.query(By.css('av-button[label="Change company"]')),
			).toBeNull();
			expect(TestBed.inject(SiteCreationEditService).isActiveStepValid()).toBe(false);
			expect(TestBed.inject(SiteCreationEditService).activeStepResult()).toBeNull();
		});
	});
});
