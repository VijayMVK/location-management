import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { IUserGuideUploadHistory } from 'app/core/features/configuration/user-guide/models/user-guide-upload-history.model';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class UserGuideMainPageService {
  private readonly resourceUrl = environment.serverApiUrl + 'api/sm' + '/administration/user-guides';

  private readonly http: HttpClient = inject(HttpClient);

  uploadUserGuide(formData: FormData): Observable<void> {
    return this.http.post<void>(`${this.resourceUrl}`,formData);
  }

  getUploadHistory(): Observable<IUserGuideUploadHistory[]> {
    return this.http.get<IUserGuideUploadHistory[]>(`${this.resourceUrl}/history`);
  }
}
