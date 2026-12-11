import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ICopyType } from 'app/shared/models/copy-type.model';
import { environment } from 'src/environments/environment';
import { ILocationDetails } from 'app/shared/models/location-details.model';

@Injectable()
export class LocationManagementCopyStoreService {
  private readonly http:HttpClient = inject(HttpClient);
  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/locations';

  getCopyTypes(): Observable<ICopyType[]> {
    return this.http.get<ICopyType[]>(`${this.resourceUrl}/copy-actions`);
  }

  getCopy(locationId: number, copyTypeId: number): Observable<ILocationDetails> {
    return this.http.get<ILocationDetails>(`${this.resourceUrl}/${locationId}/actions/${copyTypeId}`);
  }
}
