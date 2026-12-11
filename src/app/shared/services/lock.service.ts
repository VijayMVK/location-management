import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';

@Injectable({
  providedIn: 'root'
})
export class LockService {
  private readonly http = inject(HttpClient);


  public resourceUrl = environment.serverApiUrl + 'api/sm/locks';

  activateLock(params: IActivateLockParams): Observable<number> {
    return this.http.post<number>(`${this.resourceUrl}/${params.resourceType}/${params.resourceId}`, {});
  }

  deactivateLock(params: IDeactivateLockParams): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${params.resourceType}`);
  }

  deactivateAllLocks(): Observable<void> {
    return this.http.delete<void>(this.resourceUrl);
  }
}
