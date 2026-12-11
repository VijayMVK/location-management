import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {environment} from 'src/environments/environment';
import {Observable} from 'rxjs';
import {ICompanyGeneralInfo} from 'app/core/features/company-management/models/company-general-info.model';
import {ICompanyKPI} from 'app/core/features/company-management/models/company-kpi.model';
import {ILocationGeneralInfo} from 'app/shared/models/location-general-info.model';
import {createRequestOption} from 'app/shared/utils/request-util';

@Injectable()
export class CompanyManagementOverviewService {
    protected http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    filterCompanies(req?: any): Observable<HttpResponse<ICompanyGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompanyGeneralInfo[]>(`${this.resourceUrl}/companies/filtered`, {
            params: options,
            observe: 'response'
        });
    }

    getKpiInfo(): Observable<HttpResponse<ICompanyKPI>> {
        return this.http.get<ICompanyKPI>(`${this.resourceUrl}/companies/aggregations`, { observe: 'response' });
    }

    exportStandardView(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/exports/standard`, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    exportDetailedView(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/exports/detailed`, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getLocationsByCompanyAndStatus(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locationsByCompanyAndStatus`, {
            params: options,
            observe: 'response'
        });
    }
}
