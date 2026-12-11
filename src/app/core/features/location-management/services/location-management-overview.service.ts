import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { ILocationKPI } from 'app/shared/models/location-kpi.model';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable()
export class LocationManagementOverviewService {
    protected http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    filterLocations(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locations/filtered`, { params: options, observe: 'response' });
    }

    getKpiInfo(): Observable<HttpResponse<ILocationKPI>> {
        return this.http.get<ILocationKPI>(`${this.resourceUrl}/locationsAggregations`, { observe: 'response' });
    }

    exportStandardView(params?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/locations/export-standard`, null, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    exportDetailedView(params?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/locations/export-detailed`, null, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
