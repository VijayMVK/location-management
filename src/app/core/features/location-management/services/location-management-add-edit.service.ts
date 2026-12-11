import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';

import { environment } from 'src/environments/environment';
import { catchError, Observable, shareReplay, throwError } from 'rxjs';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ICompany } from 'app/shared/models/company.model';
import { ICurrency } from 'app/shared/models/currency.model';
import { ICategory } from 'app/shared/models/category.model';
import { IBrand } from 'app/shared/models/brand.model';
import { IBackOffice } from 'app/shared/models/back-office.model';
import { ICity } from 'app/shared/models/city.model';
import { IDivision } from 'app/shared/models/division.model';
import { ICountry } from 'app/shared/models/country.model';
import { ICluster } from 'app/shared/models/cluster.model';
import { IBranch } from 'app/shared/models/branch.model';
import { IAirport } from 'app/shared/models/airport.model';
import { ITerminal } from 'app/shared/models/terminal.model';
import { IOperation } from 'app/shared/models/operation.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { IGlobalShopCode } from 'app/shared/models/mis-code.model';
import { IGlobalShopCodeParams } from 'app/shared/models/global-shop-code-params.model';
import { Page } from 'app/shared/models/page.model';
import {
  IExternalBrandsByIdsResponseType,
  ILocationHistory,
  ICityParams,
  ITransitLocationParams,
  IOperationParams,
  ILocationValidationErrors,
} from 'app/shared/models/location-management-response-models';

@Injectable({
  providedIn: 'root',
})
export class LocationManagementAddEditService {
  private readonly http = inject(HttpClient);

  public resourceUrl = environment.serverApiUrl + 'api' + '/sm';
  private readonly locationDetailsCache: Map<number, Observable<ILocationDetails>> = new Map();
  private readonly backOfficeCache: Map<string, Observable<IBackOffice[]>> = new Map();

  getLocationDetails(id: number): Observable<ILocationDetails> {
    if (!this.locationDetailsCache.has(id)) {
            const request = this.http.get<ILocationDetails>(`${this.resourceUrl}/location-details/${id}`).pipe(
                shareReplay(1),
                catchError(error => {
                    this.locationDetailsCache.delete(id);
                    return throwError(() => error);
                })
            );
            this.locationDetailsCache.set(id, request);
        }
        return this.locationDetailsCache.get(id);
  }

  clearLocationDetailsCache(id: number): void {
        this.locationDetailsCache.delete(id);
  }

  getCompanies(): Observable<ICompany[]> {
    return this.http.get<ICompany[]>(`${this.resourceUrl}/companies/by-user`);
  }

  getCountries(req: any): Observable<ICountry[]> {
    const options = createRequestOption(req);
    return this.http.get<ICompany[]>(`${this.resourceUrl}/cluster-countries`, {
      params: options,
    });
  }

  getBrands(req: any): Observable<Page<IBrand>> {
    const options = createRequestOption(req);
    return this.http.get<Page<IBrand>>(`${this.resourceUrl}/location/brands`, {
      params: options,
    });
  }

  getAllBrandIds(): Observable<number[]> {
    return this.http.get<number[]>(`${this.resourceUrl}/location/brands/ids`);
  }

  getBrandsByIds(
    ids: number[],
  ): Observable<HttpResponse<IExternalBrandsByIdsResponseType>> {
    return this.http.post<IExternalBrandsByIdsResponseType>(
      `${this.resourceUrl}/location/brands/by-ids`,
      ids,
      { observe: 'response' },
    );
  }

  getCurrencies(): Observable<ICurrency[]> {
    return this.http.get<ICurrency[]>(
      `${this.resourceUrl}/location-currencies`,
    );
  }

  getCategories(): Observable<ICategory[]> {
    return this.http.get<ICategory[]>(
      `${this.resourceUrl}/location-categories`,
    );
  }

  getHistory(req?: any) {
    const options = createRequestOption(req);
    return this.http.get<ILocationHistory[]>(
      `${this.resourceUrl}/field-history`,
      { params: options },
    );
  }

  // ---- Fetching data depending on another field -----

  getCountryCompany(req: any): Observable<HttpResponse<ICountry>> {
    const options = createRequestOption(req);
    return this.http.get<IDivision>(`${this.resourceUrl}/company-countries`, {
      params: options,
      observe: 'response',
    });
  }

  getCluster(req: any): Observable<HttpResponse<ICluster>> {
    const options = createRequestOption(req);
    return this.http.get<ICluster>(`${this.resourceUrl}/cluster-company`, {
      params: options,
      observe: 'response',
    });
  }

  getDivision(req: any): Observable<HttpResponse<IDivision>> {
    const options = createRequestOption(req);
    return this.http.get<IDivision>(`${this.resourceUrl}/company-division`, {
      params: options,
      observe: 'response',
    });
  }

  getBranchesCompany(req: any) {
    const options = createRequestOption(req);
    return this.http.get<IBranch[]>(`${this.resourceUrl}/branch-location`, {
      params: options,
    });
  }

  getBackOffices(req: any): Observable<IBackOffice[]> {
    const options = createRequestOption(req);
    const cacheKey = this.buildCacheKeyFromParams(options);

        if (!this.backOfficeCache.has(cacheKey)) {
            const request = this.http.get<IBackOffice[]>(`${this.resourceUrl}/location-back-office`, { params: options }).pipe(
                shareReplay(1),
                catchError(error => {
                    this.backOfficeCache.delete(cacheKey);
                    return throwError(() => error);
                })
            );
            this.backOfficeCache.set(cacheKey, request);
        }
        return this.backOfficeCache.get(cacheKey);
  }

   private buildCacheKeyFromParams(params: HttpParams): string {
        const keys = params?.keys()?.sort((a, b) => a?.localeCompare(b));
        return keys?.map(key => `${key}=${params?.get(key)}`)?.join('&');
    }

  getCities(req: ICityParams) {
    const options = createRequestOption(req);
    return this.http.get<ICity[]>(`${this.resourceUrl}/country-cities`, {
      params: options,
    });
  }

  getLocationValidations(id: number): Observable<ILocationValidationErrors> {
    return this.http.get<ILocationValidationErrors>(`${this.resourceUrl}/locations/${id}/validation-errors`);
  }

  getLocalShopCodes(req: any): Observable<HttpResponse<string[]>> {
    const options = createRequestOption(req);
    return this.http.get<string[]>(
      `${this.resourceUrl}/localShopCode-company`,
      { params: options, observe: 'response' },
    );
  }

  getNewGlobalShopCode(
    req: IGlobalShopCodeParams,
  ): Observable<HttpResponse<IGlobalShopCode>> {
    const options = createRequestOption(req);
    return this.http.get<IGlobalShopCode>(
      `${this.resourceUrl}/global-shop-code`,
      { params: options, observe: 'response' },
    );
  }

  getOperations(
    params: IOperationParams,
  ): Observable<HttpResponse<IOperation[]>> {
    const options = createRequestOption(params);
    return this.http.get<IOperation[]>(
      `${this.resourceUrl}/location-operations-by-country`,
      { params: options, observe: 'response' },
    );
  }

  getAirports(
    params: ITransitLocationParams,
  ): Observable<HttpResponse<IAirport[]>> {
    const options = createRequestOption(params);
    return this.http.get<IAirport[]>(
      `${this.resourceUrl}/airport-by-country-and-operation`,
      { params: options, observe: 'response' },
    );
  }

  getTerminals(airportId: number): Observable<HttpResponse<ITerminal[]>> {
    return this.http.get<ITerminal[]>(
      `${this.resourceUrl}/airport-terminal/${airportId}`,
      { observe: 'response' },
    );
  }

  getLocationStatusReasonByLocationStatus(
    params: any,
  ): Observable<HttpResponse<string[]>> {
    const options = createRequestOption(params);
    return this.http.get<string[]>(
      `${this.resourceUrl}/locations/status/reasons`,
      {
        params: options,
        observe: 'response',
      },
    );
  }

  // --------------

  saveNewLocationAsDraft(
    location: ILocationDetails,
  ): Observable<HttpResponse<any>> {
    return this.http.post(
      `${this.resourceUrl}/location-draft`,
      { ...location },
      { observe: 'response' },
    );
  }

  saveExistingLocationAsDraft(
    id: number,
    location: ILocationDetails,
  ): Observable<HttpResponse<ILocationDetails>> {
    this.clearLocationDetailsCache(id);
    return this.http.put(
      `${this.resourceUrl}/location/draft/${id}`,
      { ...location },
      { observe: 'response' },
    );
  }

  saveNewLocationAsPendingApproval(
    location: ILocationDetails,
  ): Observable<HttpResponse<ILocationDetails>> {
    return this.http.post(
      `${this.resourceUrl}/location-pending`,
      { ...location },
      { observe: 'response' },
    );
  }

  saveExistingLocationAsPendingApproval(
    id: number,
    location: ILocationDetails,
  ): Observable<HttpResponse<ILocationDetails>> {
    this.clearLocationDetailsCache(id);
    return this.http.put(
      `${this.resourceUrl}/location/submit/${id}`,
      { ...location },
      { observe: 'response' },
    );
  }

  saveNewLocationAsSubmitted(
    location: ILocationDetails,
  ): Observable<HttpResponse<ILocationDetails>> {
    return this.http.post(
      `${this.resourceUrl}/location-submitted`,
      { ...location },
      { observe: 'response' },
    );
  }

  saveExistingLocationAsSubmitted(
    id: number,
    location: ILocationDetails,
  ): Observable<HttpResponse<ILocationDetails>> {
    this.clearLocationDetailsCache(id);
    return this.http.put(
      `${this.resourceUrl}/location/approve/${id}`,
      { ...location },
      { observe: 'response' },
    );
  }

  returnLocation(
    id: number,
    req: any,
  ): Observable<HttpResponse<ILocationDetails>> {
    this.clearLocationDetailsCache(id);
    const options = createRequestOption(req);
    return this.http.put(
      `${this.resourceUrl}/location/return/${id}`,
      {},
      { params: options, observe: 'response' },
    );
  }

  rejectLocation(
    id: number,
    req: any,
  ): Observable<HttpResponse<ILocationDetails>> {
    this.clearLocationDetailsCache(id);
    const options = createRequestOption(req);
    return this.http.put(
      `${this.resourceUrl}/location/reject/${id}`,
      {},
      { params: options, observe: 'response' },
    );
  }
}
