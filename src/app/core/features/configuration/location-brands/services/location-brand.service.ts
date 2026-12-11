import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { createRequestOption } from 'app/shared/utils/request-util';
import { ILocationBrandAssociation, ILocationBrandTableData } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { Page } from 'app/shared/models/page.model';

@Injectable()
export class LocationBrandService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    getLocationBrandAssociations(req?: any): Observable<HttpResponse<Page<ILocationBrandAssociation>>> {
        const options = createRequestOption(req);
        return this.http.get<Page<ILocationBrandAssociation>>(`${this.resourceUrl}/brands`, { params: options, observe: 'response' });
    }

    exportExcel(req?: ILocationBrandTableData): Observable<HttpResponse<Blob>> {
        const options = createRequestOption(req);
        return this.http.post(`${this.resourceUrl}/brands/export`, null, {params: options, observe: 'response', responseType: 'blob'});
    }

    getLocationBrandOptions(): Observable<HttpResponse<string[]>> {
        return this.http.get<string[]>(`${this.resourceUrl}/brands/types`, { observe: 'response' });
    }

    createLocationBrandAssociation(association: ILocationBrandAssociation): Observable<void> {
        return this.http.post<void>(`${this.resourceUrl}/brands`, association);
    }

    updateLocationBrandAssociation(id: number, association: ILocationBrandAssociation): Observable<void> {
        return this.http.put<void>(`${this.resourceUrl}/brands/${id}`, association);
    }
}

