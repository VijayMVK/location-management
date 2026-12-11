import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IGridFilterCondition, IGridLazyLoadEvent } from '@avolta-ag/ng-library/components/grid';
import { SC_API_URL } from '../../../../services';
import { CompanyRow } from './company-selection-grid';
import {
	toCompaniesQuery,
	toGridFilterOptions,
} from './company-selection-grid/company-selection-grid.mapper';
import { CompaniesFilters } from './company-selection-grid/models';
import {
	LM_API_CLUSTER_COUNTRIES_URL,
	SiteCreationWizardCompanySelectionDataService,
} from './site-creation-wizard-company-selection-data.service';

function gridEvent(filters: IGridFilterCondition<CompanyRow>[]): IGridLazyLoadEvent<CompanyRow> {
	return {
		pageIndex: 0,
		pageSize: 10,
		sorting: { field: 'countryName', order: 'asc' },
		filters,
		groupBy: [],
	};
}

describe('Company query mapping and serialization', () => {
	let service: SiteCreationWizardCompanySelectionDataService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting()],
		});
		service = TestBed.inject(SiteCreationWizardCompanySelectionDataService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it('sorts by subregion code, country code, then company code by default', () => {
		expect(toCompaniesQuery({ ...gridEvent([]), sorting: null }).sort).toEqual([
			'subregion.code,asc',
			'country.code,asc',
			'code,asc',
		]);
	});

	it('sorts by subregion code when the subregion column is sorted descending', () => {
		const query = toCompaniesQuery({ ...gridEvent([]), sorting: { field: 'subregionName', order: 'desc' } });
		expect(query.sort).toEqual(['subregion.code,desc']);
	});

	it('orders company selector lookups by code and facet options by their code - name label', () => {
		service.getCountriesByCluster(3, 'company').subscribe(countries => {
			expect(countries.map(country => country.code)).toEqual(['CH', 'FR']);
		});
		http.expectOne(request => request.url === LM_API_CLUSTER_COUNTRIES_URL).flush([
			{ id: 2, code: 'FR', codeIso: 'FRA', codeAlternative: 'F', name: 'France' },
			{ id: 1, code: 'CH', codeIso: 'CHE', codeAlternative: 'SUI', name: 'Switzerland' },
		]);

		service.getOperationsByCountry(1).subscribe(operations => {
			expect(operations.map(operation => operation.code)).toEqual(['A1', 'Z1']);
		});
		http.expectOne(req => req.url.endsWith('/location-operations-by-country')).flush([
			{ id: 2, code: 'Z1', name: 'Zulu' },
			{ id: 1, code: 'A1', name: 'Alpha' },
		]);

		service.getBranchesByCompanyAndCountry('company', 1).subscribe(branches => {
			expect(branches.map(branch => branch.code)).toEqual(['A1', 'Z1']);
		});
		http.expectOne(req => req.url.endsWith('/branch-location')).flush([
			{ id: 2, code: 'Z1', name: 'Zulu' },
			{ id: 1, code: 'A1', name: 'Alpha' },
		]);

		service.getBackOfficesByCompanyAndBranch('company', 1).subscribe(backOffices => {
			expect(backOffices.map(backOffice => backOffice.code)).toEqual(['A1', 'Z1']);
		});
		http.expectOne(req => req.url.endsWith('/location-back-office')).flush([
			{ id: 2, code: 'Z1', name: 'Zulu' },
			{ id: 1, code: 'A1', name: 'Alpha' },
		]);

		expect(
			toGridFilterOptions({
				subregions: [
					{ id: 10, code: 'BU09', name: 'APAC' },
					{ id: 5, code: 'BU06A', name: 'Brazil' },
				],
				countries: [
					{ id: 102, code: 'IT', name: 'Italy' },
					{ id: 101, code: 'CH', name: 'Switzerland' },
				],
			}),
		).toEqual({
			subregionName: [
				{ key: 5, label: 'BU06A - Brazil' },
				{ key: 10, label: 'BU09 - APAC' },
			],
			countryName: [
				{ key: 101, label: 'CH - Switzerland' },
				{ key: 102, label: 'IT - Italy' },
			],
		});
	});

	it('preserves the country exclusion and operator alongside Spring pagination in the HTTP request', () => {
		const query = toCompaniesQuery(
			gridEvent([
				{
					field: 'countryName',
					value: null,
					values: [11],
					filterType: 'string',
					condition: 'not_equals',
					operator: 'or',
				},
			]),
		);

		expect(query).toEqual({
			page: 0,
			size: 10,
			sort: ['country.code,asc'],
			filters: {
				countryIds: [11],
			},
			filterConditions: [{ field: 'countryIds', condition: 'not_equals', operator: 'or' }],
		});
		service.getCompanies(query).subscribe();
		const request = http.expectOne(req => req.url === `${SC_API_URL}companies`);
		expect(request.request.method).toBe('GET');
		expect(request.request.params.keys().sort()).toEqual([
			'countryIds',
			'filterConditions',
			'page',
			'size',
			'sort',
		]);
		expect(request.request.params.get('countryIds')).toBe('11');
		expect(request.request.params.get('filterConditions')).toBe(
			'[{"field":"countryIds","condition":"not_equals","operator":"or"}]',
		);
		const requestUrl = new URL(request.request.urlWithParams, window.location.origin);
		expect(requestUrl.searchParams.get('filterConditions')).toBe(JSON.stringify(query.filterConditions));
		expect(request.request.params.get('page')).toBe('0');
		expect(request.request.params.get('size')).toBe('10');
		expect(request.request.params.getAll('sort')).toEqual(['country.code,asc']);
		request.flush({});
	});

	it('keeps metadata separate for text and subregion filters and merges equivalent rules', () => {
		const query = toCompaniesQuery(
			gridEvent([
				{
					field: 'company',
					value: 'Retail',
					filterType: 'string',
					condition: 'contains',
					operator: 'and',
				},
				{ field: 'subregionName', value: 21, filterType: 'string', condition: 'equals' },
				{
					field: 'subregionName',
					value: 22,
					filterType: 'string',
					condition: 'equals',
					operator: 'or',
				},
			]),
		);
		expect(query.filters).toEqual({
			query: 'Retail',
			subregionIds: [21, 22],
		});
		expect(query.filterConditions).toEqual([
			{ field: 'query', condition: 'contains', operator: 'and' },
			{ field: 'subregionIds', condition: 'equals', operator: 'or' },
		]);
		service.getCompanies(query).subscribe();
		const request = http.expectOne(req => req.url === `${SC_API_URL}companies`);
		expect(request.request.params.get('query')).toBe('Retail');
		expect(request.request.params.get('subregionIds')).toBe('21,22');
		expect(request.request.params.get('filterConditions')).toBe(JSON.stringify(query.filterConditions));
		request.flush({});
	});

	it('omits empty filter values and their metadata', () => {
		expect(
			toCompaniesQuery(
				gridEvent([
					{ field: 'company', value: '', filterType: 'string', condition: 'contains' },
					{
						field: 'countryName',
						value: null,
						values: [],
						filterType: 'string',
						condition: 'equals',
					},
					{ field: 'subregionName', value: null, filterType: 'string', condition: 'equals' },
				]),
			),
		).toEqual({
			page: 0,
			size: 10,
			sort: ['country.code,asc'],
			filters: {},
			filterConditions: [],
		});
		service.getCompanies({ page: 0, size: 10, sort: [], filters: {}, filterConditions: [] }).subscribe();
		const request = http.expectOne(req => req.url === `${SC_API_URL}companies`);
		expect(request.request.params.keys().sort()).toEqual(['page', 'size']);
		request.flush({});
	});

	it.each([
		{ condition: 'not_equals', operator: 'or' },
		{ condition: 'equals', operator: 'and' },
	] as const)('rejects conflicting rules rather than losing their meaning: %j', metadata => {
		expect(() =>
			toCompaniesQuery(
				gridEvent([
					{
						field: 'countryName',
						value: 11,
						filterType: 'string',
						condition: 'equals',
						operator: 'or',
					},
					{ field: 'countryName', value: 12, filterType: 'string', ...metadata },
				]),
			),
		).toThrow('Company filter countryIds cannot combine different conditions or operators.');
	});

	it('keeps legacy filters and repeated sort parameters unchanged when metadata is absent', () => {
		service
			.getCompanies({
				page: 2,
				size: 20,
				sort: ['code,desc', 'country.name,asc'],
				filters: { query: 'Retail', countryIds: [11, 12], subregionIds: [21] },
			})
			.subscribe();
		const request = http.expectOne(req => req.url === `${SC_API_URL}companies`);
		expect(request.request.params.keys().sort()).toEqual([
			'countryIds',
			'page',
			'query',
			'size',
			'sort',
			'subregionIds',
		]);
		expect(request.request.params.get('countryIds')).toBe('11,12');
		expect(request.request.params.getAll('sort')).toEqual(['code,desc', 'country.name,asc']);
		request.flush({});
	});

	it('does not send orphaned metadata without an active filter', () => {
		const filters: CompaniesFilters = {
			countryIds: [],
		};
		service
			.getCompanies({
				page: 0,
				size: 10,
				sort: [],
				filters,
				filterConditions: [
					{ field: 'query', condition: 'contains', operator: 'and' },
					{ field: 'countryIds', condition: 'not_equals', operator: 'or' },
				],
			})
			.subscribe();
		const request = http.expectOne(req => req.url === `${SC_API_URL}companies`);
		expect(request.request.params.keys().sort()).toEqual(['page', 'size']);
		request.flush({});
	});
});
