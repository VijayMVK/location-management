import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable()
export class LocationLoyaltyPanelService {
  private readonly http = inject(HttpClient);

  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';

  getRightPanelInfo(locationId: number): Observable<ILoyaltyRightPanelResponse> {
    return this.http.get<ILoyaltyRightPanelResponse>(`${this.resourceUrl}/${locationId}`);
  }

  getDietaryTypes(): Observable<ILookup[]> {
    const resourceUrl = environment.serverApiUrl + 'api/sm/enums/dietary-types';
    return this.http.get<ILookup[]>(`${resourceUrl}`);
  }

  getPartnerPrograms(): Observable<ILookup[]> {
    return this.http.get<ILookup[]>(`${this.resourceUrl}/partner-programs`);
  }

  getLoyaltyParticipationOptions(params: { query: string }): Observable<string[]> {
    const options = createRequestOption(params);
    const resourceUrl = environment.serverApiUrl + 'api/sm/enums/loyalty-participation-options';
    return this.http.get<string[]>(`${resourceUrl}`, { params: options });
  }

  saveLoyalty(loyalty: ILoyalty): Observable<ILoyalty> {
    return this.http.put<ILoyalty>(`${this.resourceUrl}`, loyalty);
  }
}
