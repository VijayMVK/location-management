import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ILookup } from 'app/shared/models/lookup.model';
import { Observable } from 'rxjs';
import { createRequestOption } from 'app/shared/utils/request-util';
import { IBusinessTypesLevel2Params, IFbBrandByIdsResponseType, IFbMonoBrandOption, IHybridTypeParams, ILocationBrandParams, IQueryParam, ISchengenParams, ISecurityZoneParams, IServiceFormatKitchenConceptParams } from 'app/shared/models/location-management-response-models';
import { IBrand } from 'app/shared/models/brand.model';
import { Page } from 'app/shared/models/page.model';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementFieldsOptionsService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api/sm/enums';

    getAvoltaBrands(params: IQueryParam): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/dufry-brands`, { params: options, observe: 'response' });
    }

    getErpTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/erp-types`, { params: options, observe: 'response' });
    }

    getFinancialShopTypes(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/financial-shop-types`, { params: options, observe: 'response' });
    }

    getHudsonConcepts(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/hudson-concepts`, { params: options, observe: 'response' });
    }

    getPosTechnologies(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/pos-techs`, { params: options, observe: 'response' });
    }

    getPosTechTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/pos-tech-types`, { params: options, observe: 'response' });

    }

    getSupplyChainRegions(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/supply-chain-regions`, { params: options, observe: 'response' });
    }

    getBusinessTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/business-types`, { params: options, observe: 'response' });
    }

    getBusinessTypesLevel2(params: IBusinessTypesLevel2Params): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/business-types/level2`, { params: options, observe: 'response' });
    }

    getTerminalPassengerTypes(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/passenger-types`, { params: options, observe: 'response' });
    }

    getSecurityZones(params: ISecurityZoneParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/security-zones`, { params: options, observe: 'response' });
    }

    getSchengenOptions(params: ISchengenParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/schengen-options`, { params: options, observe: 'response' });
    }

    getShopGrades(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/shop-grades`, { params: options, observe: 'response' });
    }

    getHybridTypes(params: IHybridTypeParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/hybrid-types`, { params: options, observe: 'response' });
    }

    getTaxationTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/taxation-types`, { params: options, observe: 'response' });
    }

    getShopTypes(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/shop-types`, { params: options, observe: 'response' });
    }

    getServiceFormats(params: IServiceFormatKitchenConceptParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/service-formats`, { params: options, observe: 'response' });
    }

    getKitchenConcepts(params: IServiceFormatKitchenConceptParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/kitchen-concepts`, { params: options, observe: 'response' });
    }

    getLocationBrands(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/shop-brands`, { params: options, observe: 'response' });
    }

    getChannels(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/channels`, { params: options, observe: 'response' });
    }

    getSalesTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/sales-types`, { params: options, observe: 'response' });
    }

    getLocationStatuses(params: any): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/location-statuses`, { params: options, observe: 'response' });
    }

    getLocationTypes(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.resourceUrl}/location-types`, { params: options, observe: 'response' });
    }

    getWarehouseTypes(): Observable<HttpResponse<ILookup[]>> {
        return this.http.get<ILookup[]>(`${this.resourceUrl}/warehouse-types`, { observe: 'response' });
    }

    getAvoltaFbBrands(params: ILocationBrandParams): Observable<HttpResponse<ILookup[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILookup[]>(`${this.resourceUrl}/avolta-fb-brands`, { params: options, observe: 'response' });
    }

    getFbMonoBrands(params: ILocationBrandParams): Observable<HttpResponse<IFbMonoBrandOption[]>> {
        const options = createRequestOption(params);
        return this.http.get<IFbMonoBrandOption[]>(`${this.resourceUrl}/external-fb-mono-brands`, { params: options, observe: 'response' });
    }

    getFbBrands(req: any): Observable<Page<IBrand>> {
        const options = createRequestOption(req);
        return this.http.get<Page<IBrand>>(`${this.resourceUrl}/external-fb-multi-brands`, { params: options });
    }

    getAllFbBrandIds(): Observable<number[]> {
        return this.http.get<number[]>(`${this.resourceUrl}/external-fb-multi-brands/ids`);
    }

    getFbBrandsByIds(ids: number[]): Observable<HttpResponse<IFbBrandByIdsResponseType>> {
        return this.http.post<IFbBrandByIdsResponseType>(`${this.resourceUrl}/external-fb-multi-brands/by-ids`, ids, { observe: 'response' });
    }
}
