import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SITE_CREATION_ADMIN_API_URL } from '../constants/site-creation-admin.constants';
import { UpsertFieldRequest } from '../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from './site-creation-admin-api.service';

describe('SiteCreationAdminApiService', () => {
	let service: SiteCreationAdminApiService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting()],
		});
		service = TestBed.inject(SiteCreationAdminApiService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it('should load handlers, lookup sources and process definitions', () => {
		service.getHandlers().subscribe();
		service.getLookupSources().subscribe();
		service.getProcessDefinitions().subscribe();
		service.getProcessDefinition(7).subscribe();

		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}handlers/details`).request.method).toBe('GET');
		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}lookup-sources`).request.method).toBe('GET');
		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}process-definitions`).request.method).toBe('GET');
		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}process-definitions/7`).request.method).toBe('GET');
	});

	it('should create a process definition', () => {
		service.createProcessDefinition({ name: 'standard-shop-creation', version: 1 }).subscribe();

		const request = http.expectOne(`${SITE_CREATION_ADMIN_API_URL}process-definitions`);
		expect(request.request.method).toBe('POST');
		expect(request.request.body).toEqual({ name: 'standard-shop-creation', version: 1 });
	});

	it('should call the step endpoints', () => {
		const step = { sequenceNo: 1, stepKey: 'FINANCE_CHECK', handlerKey: 'MANUAL_INPUT', required: true, config: null };
		service.createStep(3, step).subscribe();
		service.updateStep(11, step).subscribe();
		service.reorderSteps(3, { stepIds: [12, 11] }).subscribe();
		service.deleteStep(11).subscribe();

		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}process-definitions/3/steps`).request.method).toBe('POST');
		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}process-definitions/3/steps/order`).request.body).toEqual({
			stepIds: [12, 11],
		});
		const stepRequests = http.match(`${SITE_CREATION_ADMIN_API_URL}steps/11`);
		expect(stepRequests.map(request => request.request.method)).toEqual(['PUT', 'DELETE']);
	});

	it('should call the field and dependency endpoints', () => {
		const field: UpsertFieldRequest = {
			fieldKey: 'city_id',
			label: 'City',
			dataType: 'NUMBER',
			required: true,
			displayOrder: 1,
		};
		const rule = { targetFieldKey: 'city_id', ruleType: 'VISIBLE_IF' as const, expression: 'true', message: null };
		service.createField(11, field).subscribe();
		service.updateField(102, field).subscribe();
		service.deleteField(102).subscribe();
		service.createDependency(11, rule).subscribe();
		service.updateDependency(501, rule).subscribe();
		service.deleteDependency(501).subscribe();

		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}steps/11/fields`).request.method).toBe('POST');
		expect(http.match(`${SITE_CREATION_ADMIN_API_URL}fields/102`).map(r => r.request.method)).toEqual([
			'PUT',
			'DELETE',
		]);
		expect(http.expectOne(`${SITE_CREATION_ADMIN_API_URL}steps/11/dependencies`).request.method).toBe('POST');
		expect(http.match(`${SITE_CREATION_ADMIN_API_URL}dependencies/501`).map(r => r.request.method)).toEqual([
			'PUT',
			'DELETE',
		]);
	});
});
