import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from 'app/core/features/location-management/services/location-management-fields-options.service';
import { of } from 'rxjs';
import { EnrichmentService } from './enrichment.service';

describe('EnrichmentService FB monobrands', () => {
	let service: EnrichmentService;
	let fieldsOptionsService: LocationManagementFieldsOptionsService;
	let addEditService: LocationManagementAddEditService;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				EnrichmentService,
				LocationManagementAddEditService,
				LocationManagementFieldsOptionsService,
				provideHttpClient(),
				provideHttpClientTesting(),
			],
		});

		service = TestBed.inject(EnrichmentService);
		fieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
		addEditService = TestBed.inject(LocationManagementAddEditService);
	});

	it('maps legacy string FB monobrands and sorts them by code', () => {
		jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
			of(new HttpResponse({ body: ['FMB2', 'FMB1'] })),
		);

		let result: unknown;
		service.getExternalFbMonobrands('F&B Retail').subscribe(brands => {
			result = brands;
		});

		expect(fieldsOptionsService.getFbMonoBrands).toHaveBeenCalledWith({
			locationBrand: 'FB Retail',
			query: '',
		});
		expect(result).toEqual([
			{ id: 0, code: 'FMB1', description: 'FMB1' },
			{ id: 0, code: 'FMB2', description: 'FMB2' },
		]);
	});

	it('maps configured FB monobrands and keeps displayBrand and brandRegion', () => {
		jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
			of(
				new HttpResponse({
					body: [
						{
							id: 12,
							code: 'BR-2',
							description: 'Duty Free Express',
							displayBrand: 'Duty Free Express',
							brandRegion: 'Germany',
						},
						{
							code: 'BR-1',
							displayBrand: 'Boutique',
							brandRegion: 'Global',
						},
					] as any,
				}),
			),
		);

		let result: unknown;
		service.getExternalFbMonobrands('Avolta Retail Brand').subscribe(brands => {
			result = brands;
		});

		expect(result).toEqual([
			{
				id: 0,
				code: 'BR-1',
				description: 'Boutique',
				displayBrand: 'Boutique',
				brandRegion: 'Global',
			},
			{
				id: 12,
				code: 'BR-2',
				description: 'Duty Free Express',
				displayBrand: 'Duty Free Express',
				brandRegion: 'Germany',
			},
		]);
	});

	it('falls back to the brand code and drops records without a code', () => {
		jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
			of(
				new HttpResponse({
					body: [
						{ id: 3, code: 'BR-3' },
						{ id: 4 },
						'',
					] as any,
				}),
			),
		);

		let result: unknown;
		service.getExternalFbMonobrands('Avolta Retail Brand').subscribe(brands => {
			result = brands;
		});

		expect(result).toEqual([
			{
				id: 3,
				code: 'BR-3',
				description: 'BR-3',
				displayBrand: undefined,
				brandRegion: undefined,
			},
		]);
	});

	it('keeps brandRegion on paged FB multibrands', () => {
		jest.spyOn(fieldsOptionsService, 'getFbBrands').mockReturnValue(
			of({
				content: [
					{ id: 1, code: 'Acafe', brandRegion: 'Global' },
					{ id: 4, code: 'Aperol', brandRegion: 'Global' },
				],
				totalElements: 2,
			} as any),
		);

		let result: unknown;
		service.getExternalFbMultibrands('External F&B Multibrand', 0, 20, '').subscribe(page => {
			result = page.content;
		});

		expect(result).toEqual([
			{ id: 1, code: 'Acafe', description: 'Acafe', brandRegion: 'Global' },
			{ id: 4, code: 'Aperol', description: 'Aperol', brandRegion: 'Global' },
		]);
	});

	it('treats a missing FB monobrand response body as an empty list', () => {
		jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(
			of(new HttpResponse({ body: null })),
		);

		let result: unknown;
		service.getExternalFbMonobrands('Avolta Retail Brand').subscribe(brands => {
			result = brands;
		});

		expect(result).toEqual([]);
	});

	it('treats missing lookup bodies as empty collections', () => {
		jest.spyOn(addEditService, 'getCurrencies').mockReturnValue(of(null as any));
		jest.spyOn(fieldsOptionsService, 'getPosTechnologies').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(fieldsOptionsService, 'getPosTechTypes').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(fieldsOptionsService, 'getLocationBrands').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(addEditService, 'getBrands').mockReturnValue(of({ content: null } as any));
		jest.spyOn(fieldsOptionsService, 'getFbBrands').mockReturnValue(of({ content: null } as any));
		jest.spyOn(fieldsOptionsService, 'getServiceFormats').mockReturnValue(of(new HttpResponse({ body: null })));
		jest.spyOn(fieldsOptionsService, 'getKitchenConcepts').mockReturnValue(of(new HttpResponse({ body: null })));

		const results: unknown[] = [];
		service.getCurrencies().subscribe(value => results.push(value));
		service.getPosTechnologies().subscribe(value => results.push(value));
		service.getPosTechnologyTypes().subscribe(value => results.push(value));
		service.getLocationBrands('AIRPORT_SHOP', 'RETAIL').subscribe(value => results.push(value));
		service.getAvoltaRetailBrands().subscribe(value => results.push(value));
		service.getAvoltaFbBrands('Avolta Retail Brand').subscribe(value => results.push(value));
		service.getExternalRetailMonobrands(0, 10, '').subscribe(value => results.push(value.content));
		service.getExternalMultibrands(0, 10, '').subscribe(value => results.push(value.content));
		service.getExternalFbMultibrands('External FB Multibrand', 0, 10, '').subscribe(value => results.push(value.content));
		service.getServiceFormats('General').subscribe(value => results.push(value));
		service.getKitchenConcepts('Kitchen').subscribe(value => results.push(value));

		expect(results).toEqual([[], [], [], [], [], [], [], [], [], [], []]);
	});
});
