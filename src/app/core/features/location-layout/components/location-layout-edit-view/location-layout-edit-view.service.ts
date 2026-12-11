import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { Observable } from 'rxjs';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { environment } from 'src/environments/environment';
import { createRequestOption } from 'app/shared/utils/request-util';
import { ILayoutHistory } from 'app/core/features/location-layout/models/layout-history.model';

@Injectable()
export class LocationLayoutEditViewService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api/sm';

    getLocationLayouts(req: any): Observable<HttpResponse<ILayoutVersion[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILayoutVersion[]>(`${this.resourceUrl}/location-layout`, { params: options, observe: 'response' });
    }

    updateLocationLayout(layout: ILayoutVersion): Observable<HttpResponse<ILayoutVersion>> {
        return this.http.put(`${this.resourceUrl}/location-layout/update-layout/${layout.id}`, { ...layout }, { observe: 'response' });
    }

    saveLocationLayout(layout: ILayoutVersion, req: any): Observable<HttpResponse<ILayoutVersion>> {
        const options = createRequestOption(req);
        return this.http.post(`${this.resourceUrl}/location-layout/save-layout`, { ...layout }, { params: options, observe: 'response' });
    }

    updateFile(file: ILayoutFile): Observable<HttpResponse<ILayoutFile>> {
        return this.http.put(`${this.resourceUrl}/location-layout/files/${file.id}`, { ...file }, { observe: 'response' });
    }

    markFiles(body: any): Observable<HttpResponse<ILayoutVersion>> {
        return this.http.post(`${this.resourceUrl}/location-layout/mark/files`, body, { observe: 'response' });
    }

    getFiles(packageId: number, params: any): Observable<HttpResponse<ILayoutFile[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILayoutFile[]>(`${this.resourceUrl}/location-layout/${packageId}/files`, {
            params: options,
            observe: 'response'
        });
    }

    uploadFile(layoutId: number, body: any): Observable<HttpResponse<void>> {
        return this.http.post<void>(`${this.resourceUrl}/location-layout/${layoutId}/files`, body, { observe: 'response' });
    }

    downloadFile(fileId: number): Observable<any> {
        return this.http.get(`${this.resourceUrl}/location-layout/download-file/${fileId}`, { observe: 'response', responseType: 'blob' });
    }

    getHistory(layoutId: number): Observable<HttpResponse<ILayoutHistory[]>> {
        return this.http.get<ILayoutHistory[]>(`${this.resourceUrl}/location-layout/${layoutId}/history`, { observe: 'response' });
    }

    exportFiles(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/location-layout/export-archive`,
            {},
            { params: options, observe: 'response', responseType: 'blob' }
        );
    }

    getArchivedLayouts(params: any): Observable<HttpResponse<ILayoutVersion[]>> {
        const options = createRequestOption(params);
        return this.http.get<ILayoutVersion[]>(`${this.resourceUrl}/location-layout/archived-layouts`, {
            params: options,
            observe: 'response'
        });
    }

}
