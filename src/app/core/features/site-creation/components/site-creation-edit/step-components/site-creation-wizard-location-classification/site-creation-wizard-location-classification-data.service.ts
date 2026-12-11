import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { LocationManagementFieldsOptionsService } from 'app/core/features/location-management/services/location-management-fields-options.service';
import { SC_API_URL } from 'app/core/features/site-creation/services';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { sortByCode, sortByText, toStringOptions } from '../..';
import { IdCodeDto, IdCodeShortDescriptionDto } from '../../models';
import { ReferenceSiteDTO } from './reference-site-grid';

const SC_API_SITE_TYPES_URL = `${environment.serverApiUrl}api/sm/enums/site-types`;
const SC_API_SITE_TYPES_LEVEL2_URL = `${SC_API_SITE_TYPES_URL}/level2`;
export const API_PROFIT_CENTER_LAYERS = `${environment.serverApiUrl}api/sm/enums/profit-center-layers`;
export const API_COST_CENTER_CATEGORIES = `${environment.serverApiUrl}api/sm/enums/cost-center-categories`;
export const LM_API_REFERENCE_SITES_URL = `${SC_API_URL}reference-sites`;

@Injectable({ providedIn: 'root' })
export class LocationClassificationService {
	private readonly fieldsOptionsService = inject(LocationManagementFieldsOptionsService);
	private readonly http = inject(HttpClient);

	getSiteTypes(): Observable<IDropdownOption[]> {
		const options = createRequestOption({ query: '' });
		return this.http
			.get<string[]>(SC_API_SITE_TYPES_URL, { params: options })
			.pipe(map(data => toStringOptions(data ?? [])));
	}

	getProfitCenterLayers(): Observable<IDropdownOption[]> {
		return this.http
			.get<string[]>(API_PROFIT_CENTER_LAYERS)
			.pipe(map(data => toStringOptions(data ?? [])));
	}

	getCostCenterCategories(siteType: string): Observable<IDropdownOption[]> {
		return this.http
			.get<string[]>(API_COST_CENTER_CATEGORIES, { params: { siteType } })
			.pipe(map(data => toStringOptions(data ?? [])));
	}

	getSiteTypesLevel2(siteType: string): Observable<IDropdownOption[]> {
		const options = createRequestOption({ query: '', siteType });
		return this.http
			.get<string[]>(SC_API_SITE_TYPES_LEVEL2_URL, { params: options })
			.pipe(map(data => toStringOptions(data ?? [])));
	}

	getBusinessTypes(): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getBusinessTypes({ query: '' })
			.pipe(map(({ body }) => toStringOptions(body ?? [])));
	}

	getBusinessTypeLevel2(businessType: string): Observable<IdCodeDto[]> {
		return this.fieldsOptionsService
			.getBusinessTypesLevel2({ businessType, query: '' })
			.pipe(
				map(({ body }) => {
					const options = (body ?? []).map(({ id, code }) => ({ id, code }));
					return sortByCode(options);
				}),
			);
	}

	getSalesTypes(siteTypeLevel2: string): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getSalesTypes({ locationType: siteTypeLevel2, query: '' })
			.pipe(map(({ body }) => toStringOptions(body ?? [])));
	}

	getHybridTypes(hybridFlag: boolean): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getHybridTypes({ hybridFlag, query: '' })
			.pipe(
				map(({ body }) =>
					sortByText(body ?? [], value => value.code).map(({ code }) => ({ key: code, label: code })),
				),
			);
	}

	getChannels(siteTypeLevel2: string): Observable<IdCodeShortDescriptionDto[]> {
		return this.fieldsOptionsService.getChannels({ locationType: siteTypeLevel2, query: '' }).pipe(
			map(({ body }) =>
				sortByCode(
					((body ?? []) as any[]).map(({ id, code, description, shortCode }) => ({
						id,
						code,
						description,
						shortCode,
					})),
				),
			),
		);
	}

	getTaxationTypes(
		salesType: string,
		businessType: string,
		hybridFlag: boolean,
	): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getTaxationTypes({ salesType, businessType, hybridFlag, query: '' })
			.pipe(map(({ body }) => toStringOptions(body ?? [])));
	}

	getShopTypes(siteTypeLevel2: string): Observable<IdCodeDto[]> {
		return this.fieldsOptionsService
			.getShopTypes({ locationType: siteTypeLevel2, query: '' })
			.pipe(map(({ body }) => sortByCode((body ?? []).map(({ id, code }) => ({ id, code })))));
	}

	getSupplyChainRegions(): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getSupplyChainRegions({ query: '' })
			.pipe(map(({ body }) => toStringOptions(body ?? [])));
	}

	getShopGrades(siteTypeLevel2: string, salesType: string): Observable<IdCodeDto[]> {
		return this.fieldsOptionsService
			.getShopGrades({ locationType: siteTypeLevel2, salesType, query: '' })
			.pipe(map(({ body }) => sortByCode((body ?? []).map(({ id, code }) => ({ id, code })))));
	}

	getReferenceSites(companyId: string): Observable<ReferenceSiteDTO[]> {
		const options = createRequestOption({ companyId });
		return this.http
			.get<ReferenceSiteDTO[]>(LM_API_REFERENCE_SITES_URL, { params: options })
			.pipe(map(referenceSites => sortByText(referenceSites, site => site.globalShopCode)));
	}
}
