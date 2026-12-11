import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ICompany } from 'app/shared/models/company.model';
import { ICountry } from 'app/shared/models/country.model';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { IOperation } from 'app/shared/models/operation.model';
import { IRegion } from 'app/shared/models/region.model';
import { IVersion } from 'app/shared/models/version.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ByCountryParams } from '../pax.constants';
import { API_PAX_CONFIGURATION_BREAKOUT_FLAGS, PAX_CONFIGURATION_API_URL, PaxBreakoutFlags, PaxConfigurationFlagsDTO } from '../components/pax-configuration/pax-breakout-flags/pax-breakout-flags.constants';

@Injectable()
export class PaxConfigurationService {
    protected http = inject(HttpClient);

    public resourceUrl = PAX_CONFIGURATION_API_URL;

    getSubregions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/subregions`, { observe: 'response' });
    }

    getCountriesBySubregion(req?: any): Observable<HttpResponse<ICountry[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    getCompaniesByCountry(req: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/companies`, { params: options, observe: 'response' });
    }

    getOperationsByCompany(req?: any): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(req);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/operations`, { params: options, observe: 'response' });
    }

    getOperationsByCountry(req: ByCountryParams): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(req);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/country-operations`, { params: options, observe: 'response' });
    }

    checkForVersions(req?: any): Observable<boolean> {
        const options = createRequestOption(req);
        return this.http.get<boolean>(`${this.resourceUrl}/any-rule-versions`, { params: options });
    }

    getVersions(req?: any): Observable<HttpResponse<IVersion[]>> {
        const options = createRequestOption(req);
        return this.http.get<IVersion[]>(`${this.resourceUrl}/rule-versions`, { params: options, observe: 'response' });
    }

    getRuleAggregations(req: any, versionId: number) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/rule-aggregations/${versionId}`, {
            params: options,
            observe: 'response'
        });
    }

    getNewRuleAggregations(req: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/rule-aggregations/new`, {
            params: options,
            observe: 'response'
        });
    }

    getStores(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locationsSelection`, { params: options, observe: 'response' });
    }

    saveVersion(paxRule?: any) {
        return this.http.post(`${this.resourceUrl}/rule/save`, paxRule, { observe: 'response' });
    }

    getBreakoutFlags(operationId: number): Observable<PaxConfigurationFlagsDTO> {
        return this.http.get<PaxConfigurationFlagsDTO>(`${API_PAX_CONFIGURATION_BREAKOUT_FLAGS}/${operationId}`);
    }

    saveBreakoutFlags(paxBreakoutFlags: PaxBreakoutFlags, operationId: number): Observable<PaxConfigurationFlagsDTO> {
        const paxConfigurationFlags = new PaxConfigurationFlagsDTO(operationId, paxBreakoutFlags);
        return this.http.put<PaxConfigurationFlagsDTO>(API_PAX_CONFIGURATION_BREAKOUT_FLAGS, paxConfigurationFlags, { params: createRequestOption({ operationId }) });
    }
}
