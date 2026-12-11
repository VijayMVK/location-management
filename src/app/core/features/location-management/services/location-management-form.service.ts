import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IRegion } from 'app/shared/models/region.model';
import { environment } from 'src/environments/environment';
import { ILookup } from 'app/shared/models/lookup.model';

@Injectable({
  providedIn: 'root'
})
export class LocationManagementFormService {
  private readonly resourceUrl = environment.serverApiUrl + 'api/sm';

  private readonly http = inject(HttpClient);

  getRegionById(id: number): Observable<IRegion> {
    return this.http.get(`${this.resourceUrl}/regions/${id}`);
  }

  getSubRegionById(id: number): Observable<IRegion> {
    return this.http.get(`${this.resourceUrl}/subregions/${id}`);
  }

  getBusinessUnitById(id: number): Observable<ILookup> {
    return this.http.get(`${this.resourceUrl}/business-units/${id}`);
  }
}
