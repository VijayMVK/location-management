import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SC_API_URL } from '../../../../services';
import { CountryDTO, IdCodeNameDto } from '../../models';
import { CompaniesQuery, CompaniesResponseDTO } from './company-selection-grid/models';
import { sortByCode } from '../../wizard-state.utils';

const LM_API_URL = `${environment.serverApiUrl}api/sm/`;
export const LM_API_CLUSTER_COUNTRIES_URL = `${SC_API_URL}cluster-company-countries`;
const LM_API_OPERATIONS_BY_COUNTRY_URL = `${LM_API_URL}location-operations-by-country`;
const LM_API_BRANCHES_URL = `${LM_API_URL}branch-location`;
const LM_API_BACK_OFFICES_URL = `${LM_API_URL}location-back-office`;
const SC_API_COMPANIES_BY_USER_URL = `${SC_API_URL}companies`;

@Injectable({ providedIn: 'root' })
export class SiteCreationWizardCompanySelectionDataService {
	private readonly http = inject(HttpClient);

	getCompanies(query: CompaniesQuery): Observable<CompaniesResponseDTO> {
		const { filters, filterConditions, ...pagination } = query;
		let params = createRequestOption(pagination);
		if (filters.query) {
			params = params.set('query', filters.query);
		}
		if (filters.subregionIds?.length) {
			params = params.set('subregionIds', filters.subregionIds.join(','));
		}
		if (filters.countryIds?.length) {
			params = params.set('countryIds', filters.countryIds.join(','));
		}
		const activeConditions = filterConditions?.filter(metadata => params.has(metadata.field));
		if (activeConditions?.length) {
			params = params.set('filterConditions', JSON.stringify(activeConditions));
		}

		return this.http.get<CompaniesResponseDTO>(SC_API_COMPANIES_BY_USER_URL, { params });
	}

	getCountriesByCluster(clusterId: number, companyId: string): Observable<CountryDTO[]> {
		return this.http
			.get<CountryDTO[]>(LM_API_CLUSTER_COUNTRIES_URL, {
				params: { clusterId, companyId },
			})
			.pipe(map(countries => sortByCode(countries)));
	}

	getOperationsByCountry(countryId: number): Observable<IdCodeNameDto[]> {
		return this.http
			.get<IdCodeNameDto[]>(LM_API_OPERATIONS_BY_COUNTRY_URL, {
				params: { countryId, query: '' },
			})
			.pipe(map(operations => sortByCode(operations)));
	}

	getBranchesByCompanyAndCountry(companyCode: string, countryId: number): Observable<IdCodeNameDto[]> {
		return this.http
			.get<IdCodeNameDto[]>(LM_API_BRANCHES_URL, { params: { companyCode, countryId } })
			.pipe(map(branches => sortByCode(branches)));
	}

	getBackOfficesByCompanyAndBranch(companyCode: string, branchId: number): Observable<IdCodeNameDto[]> {
		return this.http
			.get<IdCodeNameDto[]>(LM_API_BACK_OFFICES_URL, { params: { companyCode, branchId } })
			.pipe(map(backOffices => sortByCode(backOffices)));
	}
}
