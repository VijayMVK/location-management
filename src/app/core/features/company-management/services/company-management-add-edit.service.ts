import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ICurrency } from 'app/shared/models/currency.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { IDivision } from 'app/shared/models/division.model';
import { Observable } from 'rxjs';
import { ICluster } from 'app/shared/models/cluster.model';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { ICompanyRegionResponseType, ICompanySubregionResponseType, IHasOpenLocationsResponseType } from 'app/core/features/company-management/models/response-types.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { ILookup } from 'app/shared/models/lookup.model';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementAddEditService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    getCompanyDetails(id: number): Observable<ICompanyDetails> {
        return this.http.get<ICompanyDetails>(`${this.resourceUrl}/companies/${id}/details`);
    }

    getCompanyValidations(id: number): Observable<{ [key: string]: string }> {
        return this.http.get<{ [key: string]: string }>(`${this.resourceUrl}/companies/${id}/validation-errors`);
    }

    saveCompanyAsDraft(company: ICompanyDetails, id?: number) {
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/draft`, { ...company }, { observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies`, { ...company }, { observe: 'response' });
    }

    saveCompanyAsApprove(company: ICompanyDetails, id?: number) {
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/approve`, { ...company }, { observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies/submitted`, { ...company }, { observe: 'response' });
    }

    saveCompanyAsSubmit(company: ICompanyDetails, id?: number) {
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/submit`, { ...company }, { observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies/pending`, { ...company }, { observe: 'response' });
    }

    getCountries(): Observable<ICountry[]> {
        return this.http.get<ICountry[]>(`${this.resourceUrl}/location-countries`);
    }

    getRegions(countryId: number): Observable<HttpResponse<ICompanyRegionResponseType>> {
        return this.http.get<{ countryId: number; regions: IRegion[] }>(`${this.resourceUrl}/regions/countries/${countryId}`, {
            observe: 'response'
        });
    }

    getSubregions(countryId: number, regionId: number): Observable<HttpResponse<ICompanySubregionResponseType>> {
        const options = createRequestOption({ regionId });
        return this.http.get<{ countryId: number; subregions: IRegion[] }>(`${this.resourceUrl}/subregions/countries/${countryId}`, {
            params: options,
            observe: 'response'
        });
    }

    getBusinessUnits(subregionCode: string): Observable<ILookup[]> {
        const options = createRequestOption({ subregionCode });
        return this.http.get<ILookup[]>(`${this.resourceUrl}/business-units/by-subregion`, {
            params: options
        });
    }

    getDivisions(): Observable<IDivision[]> {
        return this.http.get<IDivision[]>(`${this.resourceUrl}/company/divisions`);
    }

    getClusters(): Observable<ICluster[]> {
        return this.http.get<ICluster[]>(`${this.resourceUrl}/company/clusters`);
    }

    getCurrencies(): Observable<ICurrency[]> {
        return this.http.get<ICurrency[]>(`${this.resourceUrl}/location-currencies`);
    }

    getCompanyStatuses(): Observable<ILookup[]> {
        return this.http.get<ILookup[]>(`${this.resourceUrl}/enums/company-statuses`);
    }

    getReportingActiveStatuses(): Observable<ILookup[]> {
        return this.http.get<ILookup[]>(`${this.resourceUrl}/enums/reporting-active-statuses`);
    }

    checkDuplicateFieldAsync(req?: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/duplicates`, { params: options, observe: 'response' });
    }

    getHistory(req?: any) {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/company-history`, { params: options, observe: 'response' });
    }

    getGroups(): Observable<HttpResponse<string[]>> {
        return this.http.get<string[]>(`${this.resourceUrl}/enums/groups`, { observe: 'response' });
    }

    hasOpenLocations(id: number): Observable<IHasOpenLocationsResponseType> {
        return this.http.get<IHasOpenLocationsResponseType>(`${this.resourceUrl}/companies/${id}/has-open-locations`);
    }
}
