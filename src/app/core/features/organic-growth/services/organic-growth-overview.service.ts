import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
    IOrganicGrowthHistory,
    IOrganicGrowthPeriod,
    IOrganicGrowthSalesVariation,
    IOrganicGrowthStatusParameter,
    IOrganicGrowthHistoryParameter
} from 'app/core/features/organic-growth/models/organic-growth.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IOrganicGrowthFilterType } from 'app/core/features/organic-growth/models/organic-growth-filter-type.model';
import { IOrganicGrowthRightPanelResponse } from 'app/core/features/organic-growth/models/organic-growth-right-panel-response.model';
import {
    IRequestParameter,
    IPopulationType,
    IReason,
    IRequestID,
    IRequestOrganicGrowth,
    IPeriodIdParam,
    IOrganicGrowthImpactedLocationsRequest,
    IOrganicGrowthImpactedLocationsResponse
} from 'app/shared/models/organic-growth-general-info.model';

export const ORGANIC_GROWTH_URL = `${environment.serverApiUrl}api/sm/og`;

@Injectable()
export class OrganicGrowthOverviewService {
    protected http = inject(HttpClient);

    public resourceUrl = ORGANIC_GROWTH_URL;

    getPeriods(): Observable<IOrganicGrowthPeriod[]> {
        return this.http.get<IOrganicGrowthPeriod[]>(`${this.resourceUrl}/months/all`);
    }

    updateStatus(param: IOrganicGrowthStatusParameter, ids?: number[]): Observable<IOrganicGrowthPeriod> {
        const options = createRequestOption(param);
        return this.http.patch<IOrganicGrowthPeriod>(`${this.resourceUrl}/data`, ids, {
            params: options
        });
    }

    getFilterTypes(): Observable<HttpResponse<IOrganicGrowthFilterType[]>> {
        return this.http.get<IOrganicGrowthFilterType[]>(`${this.resourceUrl}/location-filters`, { observe: 'response' });
    }

    filterOrganicGrowths(req?: IRequestParameter): Observable<IPopulationType> {
        const options = createRequestOption(req);
        return this.http.get<IPopulationType>(`${this.resourceUrl}/data`, {
            params: options
        });
    }

    getSalesVariationDetails(id: number): Observable<IOrganicGrowthSalesVariation> {
        return this.http.get<IOrganicGrowthSalesVariation>(`${this.resourceUrl}/${id}/sales/discrepancies`);
    }

    getOrganicGrowthById(req: IRequestID): Observable<IOrganicGrowthRightPanelResponse> {
        const options = createRequestOption(req);
        return this.http.get<IOrganicGrowthRightPanelResponse>(`${this.resourceUrl}`, {
            params: options
        });
    }

    getReasons(): Observable<IReason[]> {
        return this.http.get<IReason[]>(`${this.resourceUrl}/reasons`);
    }

    saveOrganicGrowth(body: IRequestOrganicGrowth): Observable<IRequestOrganicGrowth> {
        return this.http.put<IRequestOrganicGrowth>(`${this.resourceUrl}`, body);
    }

    getImpactedLocations(params: IOrganicGrowthImpactedLocationsRequest): Observable<IOrganicGrowthImpactedLocationsResponse> {
        const options = createRequestOption({
            newAdjustmentReason: params.newAdjustmentReason,
            newScope: params.newScope
        });

        return this.http.get<IOrganicGrowthImpactedLocationsResponse>(`${this.resourceUrl}/${params.id}/locations`, {
            params: options
        });
    }

    exportExcel(params: IRequestParameter, ids?: number[]) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/exports`, ids, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getWarnings(params: IPeriodIdParam, ids?: number[]): Observable<HttpResponse<string>> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/data/warnings`, ids, {params: options, observe: 'response', responseType: 'text'});
    }

    getStatusForEntries(params: IPeriodIdParam): Observable<HttpResponse<string>> {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/data/statuses`, {params: options, observe: 'response', responseType: 'text'});
    }

    getHistory(req: IOrganicGrowthHistoryParameter): Observable<IOrganicGrowthHistory[]> {
        const options = createRequestOption(req);
        return this.http.get<IOrganicGrowthHistory[]>(`${this.resourceUrl}/history`, { params: options });
    }

    updateInclusionStatus(id: number, isIncluded: boolean): Observable<void> {
        return this.http.patch<void>(`${this.resourceUrl}/${id}`, isIncluded);
    }
}
