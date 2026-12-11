import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {environment} from 'src/environments/environment';
import {Observable} from 'rxjs';
import {ILocationSizeKPI} from 'app/shared/models/location-size-kpi.model';
import {IDataAccuracyParam, IDataAccuracyResponse, ILocationSizeProperty, ILocationSqmInfo, IPropertiesParam} from 'app/shared/models/location-sqm-info.model';
import {createRequestOption} from 'app/shared/utils/request-util';

@Injectable()
export class LocationSizeOverviewService {
    protected http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/location-size';
    public resourceSizeUrl = environment.serverApiUrl + 'api' + '/sm/sizes';
    public enumUrl = environment.serverApiUrl + 'api/sm/enums';

    filterLocations(req?: any): Observable<HttpResponse<any>> {
        const specificFilters = req.specificFilters;
        delete req.specificFilters;
        const options = createRequestOption(req);
        return this.http.post(`${this.resourceSizeUrl}/filtered`, specificFilters, { params: options, observe: 'response' });
    }

    getKpiInfo(params: any): Observable<HttpResponse<ILocationSizeKPI>> {
        const options = createRequestOption(params);
        return this.http.get<ILocationSizeKPI>(`${this.resourceSizeUrl}/aggregations`, {
            params: options,
            observe: 'response'
        });
    }

    exportExcel(params?: any): Observable<any> {
        const specificFilters = params.specificFilters;
        delete params.specificFilters;
        const options = createRequestOption(params);

        return this.http.post(`${this.resourceSizeUrl}/export`, specificFilters, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getLocationSize(location_id: number, params?: any): Observable<HttpResponse<ILocationSqmInfo>> {
        const options = createRequestOption(params);
        return this.http.get<ILocationSqmInfo>(`${environment.serverApiUrl}api/sm/sizes/${location_id}`, {
            params: options,
            observe: 'response'
        });
    }

    saveLocationSize(locationSqmData: ILocationSqmInfo, params: any): Observable<HttpResponse<ILocationSqmInfo>> {
        const options = createRequestOption(params);
        return this.http.put<ILocationSqmInfo>(`${environment.serverApiUrl}api/sm/sizes`, locationSqmData, {params: options, observe: 'response' });
    }

    getChangeReasons(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.enumUrl}/change-in-size-reasons`, { params: options, observe: 'response' });
    }

    getUnmappedSpaceReasons(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.enumUrl}/unmapped-space-reasons`, { params: options, observe: 'response' });
    }

    getDataAccuracyStatus(params: IDataAccuracyParam): Observable<IDataAccuracyResponse> {
        const options = createRequestOption(params);
        return this.http.get<IDataAccuracyResponse>(`${this.resourceSizeUrl}/data-accuracy-status`, { params: options });
    }

    getProperties(params: IPropertiesParam): Observable<ILocationSizeProperty[]> {
        const options = createRequestOption(params);
        return this.http.get<ILocationSizeProperty[]>(`${this.resourceSizeUrl}/properties`, {params: options });
    }
}
