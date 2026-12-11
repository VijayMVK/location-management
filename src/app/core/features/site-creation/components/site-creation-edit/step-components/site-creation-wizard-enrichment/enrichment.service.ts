import { inject, Injectable } from '@angular/core';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from 'app/core/features/location-management/services/location-management-fields-options.service';
import { ILocationBrandParams } from 'app/shared/models/location-management-response-models';
import { Page } from 'app/shared/models/page.model';
import { map, Observable } from 'rxjs';
import { sortByCode, toCodedDTOs, toLookupOptions, toStringOptions } from '../..';
import { IdCodeDescriptionDto, IdCodeDto } from '../../models';

@Injectable({ providedIn: 'root' })
export class EnrichmentService {
	private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);
	private readonly fieldsOptionsService = inject(LocationManagementFieldsOptionsService);

	getCurrencies(): Observable<IdCodeDescriptionDto[]> {
		return this.locationManagementAddEditService
			.getCurrencies()
			.pipe(map(currencies => toCodedDTOs<IdCodeDescriptionDto>(currencies ?? [])));
	}

	getPosTechnologies(): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService.getPosTechnologies({ query: '' }).pipe(
			map(({ body }) => (body ?? []) as unknown as IdCodeDto[]),
			map(results => toLookupOptions(results)),
		);
	}

	getPosTechnologyTypes(): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService.getPosTechTypes({ query: '' }).pipe(
			map(({ body }) => (body ?? []) as unknown as IdCodeDto[]),
			map(results => toLookupOptions(results)),
		);
	}

	getLocationBrands(locationType: string, businessType: string): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getLocationBrands({ locationType, businessType, query: '' })
			.pipe(map(({ body }) => toStringOptions(body ?? [])));
	}

	getAvoltaRetailBrands(): Observable<IdCodeDescriptionDto[]> {
		return this.fieldsOptionsService
			.getAvoltaBrands({ query: '' })
			.pipe(map(({ body }) => sortByCode(toCodedDTOs<IdCodeDescriptionDto>(body ?? []))));
	}

	getAvoltaFbBrands(locationBrand: string): Observable<IdCodeDescriptionDto[]> {
		return this.fieldsOptionsService
			.getAvoltaFbBrands(toLocationBrandParams(locationBrand))
			.pipe(map(({ body }) => sortByCode(toCodedDTOs<IdCodeDescriptionDto>(body ?? []))));
	}

	/** Queries one page of Retail monobrands, retaining pagination metadata. */
	getExternalRetailMonobrands(
		page: number,
		size: number,
		query: string,
	): Observable<Page<IdCodeDescriptionDto>> {
		return this.locationManagementAddEditService.getBrands({ page, size, query, sort: ['code,asc'] }).pipe(
			map(result => ({
				...result,
				content: sortByCode(toCodedDTOs<IdCodeDescriptionDto>(result.content ?? [])),
			})),
		);
	}

	/** Queries the shared Retail brand catalog for a multibrand selection. */
	getExternalMultibrands(
		page: number,
		size: number,
		query: string,
	): Observable<Page<IdCodeDescriptionDto>> {
		return this.getExternalRetailMonobrands(page, size, query);
	}

	getExternalFbMonobrands(locationBrand: string): Observable<IdCodeDescriptionDto[]> {
		return this.fieldsOptionsService
			.getFbMonoBrands(toLocationBrandParams(locationBrand))
			.pipe(
				map(({ body }) =>
					sortByCode(
						(body ?? [])
							.map(value =>
								typeof value === 'string'
									? { id: 0, code: value, description: value }
									: {
											id: value.id ?? 0,
											code: value.code,
											description: value.description ?? value.displayBrand ?? value.code,
											displayBrand: value.displayBrand,
											brandRegion: value.brandRegion,
										},
							)
							.filter(value => !!value.code) as IdCodeDescriptionDto[],
					),
				),
			);
	}

	/** Queries one page of F&B multibrands, retaining pagination metadata. */
	getExternalFbMultibrands(
		locationBrand: string,
		page: number,
		size: number,
		query: string,
	): Observable<Page<IdCodeDescriptionDto>> {
		return this.fieldsOptionsService
			.getFbBrands({ ...toLocationBrandParams(locationBrand), page, size, query, sort: ['code,asc'] })
			.pipe(
				map(result => ({
					...result,
					content: sortByCode(toCodedDTOs<IdCodeDescriptionDto>(result.content ?? [])),
				})),
			);
	}

	getServiceFormats(shopType: string): Observable<IdCodeDescriptionDto[]> {
		return this.fieldsOptionsService
			.getServiceFormats({ shopType, query: '' })
			.pipe(map(({ body }) => sortByCode(toCodedDTOs<IdCodeDescriptionDto>(body ?? []))));
	}

	getKitchenConcepts(shopType: string): Observable<IdCodeDescriptionDto[]> {
		return this.fieldsOptionsService
			.getKitchenConcepts({ shopType, query: '' })
			.pipe(map(({ body }) => sortByCode(toCodedDTOs<IdCodeDescriptionDto>(body ?? []))));
	}
}

/** The brand APIs expect the location brand without `&`. */
function toLocationBrandParams(locationBrand: string): ILocationBrandParams {
	return { locationBrand: locationBrand.replaceAll('&', ''), query: '' };
}
