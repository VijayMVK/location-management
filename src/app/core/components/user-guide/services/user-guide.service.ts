import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserGuideService {
  private readonly http: HttpClient = inject(HttpClient);

  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/administration';

  downloadUserGuide(): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.resourceUrl}/user-guides`, {
      observe: 'response',
      responseType: 'blob'
    });
  }
}
