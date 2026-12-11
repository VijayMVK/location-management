import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IBrands, ILoyaltyGridRequestParams, ILoyaltyGridResponse } from 'app/core/features/location-loyalty/models/loyalty-grid-response.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ILoyaltyExportFilters } from 'app/core/features/location-loyalty/models/loyalty-export-filters.model';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable()
export class LoyaltyOverviewService {
  private readonly http = inject(HttpClient);

  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';

  getLoyalties(requestParams: ILoyaltyGridRequestParams): Observable<ILoyaltyGridResponse> {
    const options = createRequestOption(requestParams);
    return this.http.get<ILoyaltyGridResponse>(`${this.resourceUrl}/filtered`, { params: options });
  }

  getBrands(id: number): Observable<IBrands[]> {
    const resourceUrl = environment.serverApiUrl + `api/sm/locations/${id}/brands`;
    return this.http.get<IBrands[]>(resourceUrl);
  }

  getPartnerProgramsByLocation(id: number): Observable<ILookup[]> {
    return this.http.get<ILookup[]>(`${this.resourceUrl}/${id}/partner-programs`);
  }

  exportStandardExcel(requestParams, exportFilter: ILoyaltyExportFilters): Observable<HttpResponse<Blob>> {
    const options = createRequestOption(requestParams);
    return this.http.post(`${this.resourceUrl}/export/standard`, exportFilter, {
      params: options,
      observe: 'response',
      responseType: 'blob'
    });
  }

  exportDetailedExcel(requestParams, exportFilter: ILoyaltyExportFilters): Observable<HttpResponse<Blob>> {
    const options = createRequestOption(requestParams);
    return this.http.post(`${this.resourceUrl}/export/detailed`, exportFilter, {
      params: options,
      observe: 'response',
      responseType: 'blob'
    });
  }
}
