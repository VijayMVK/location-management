import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { Observable } from 'rxjs';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class UserFiltersService {
    protected http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api';

    getUserFilters(params: any): Observable<HttpResponse<IUserFilters>> {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/sm/user-filters`, { params: options, observe: 'response' });
    }

    saveUserFilters(filters: any): Observable<HttpResponse<IUserFilters>> {
        return this.http.post(`${this.resourceUrl}/sm/user-filters`, filters, { observe: 'response' });
    }
}
