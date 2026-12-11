import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CompanySummary } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

const API_URL = `${environment.serverApiUrl}api/sm`;
export const API_URL_COMPANIES_BY_SUBREGION_SUMMARY = `${API_URL}/companies/by-subregion/summary`;

interface CompanySummaryDTO {
    readonly id: number;
    readonly code: string;
    readonly name: string;
}

@Injectable()
export class LocationSizeOverviewMassUpdateDialogService {
    protected http = inject(HttpClient);

    public resourceUrl = API_URL;

    getSubregions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/subregions/by-user-companies`, { observe: 'response' });
    }

    getCompanies(req?: any): Observable<CompanySummary[]> {
        const options = createRequestOption(req);
        return this.http.get<CompanySummaryDTO[]>(API_URL_COMPANIES_BY_SUBREGION_SUMMARY, { params: options })
            .pipe(
                map(result => result.map(it => ({
                    id: it.id,
                    code: it.code,
                    name: it.name
                } as CompanySummary)))
            );
    }

    downloadTemplate(params: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sizes/uploads/templates`, options, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    uploadTemplate(params: any, body: any): Observable<HttpResponse<number>> {
        const options = createRequestOption(params);
        return this.http.post<number>(`${this.resourceUrl}/sizes/uploads`, body, { params: options, observe: 'response' });
    }

    processUploadedFile(fileId: number) {
        return this.http.post(`${this.resourceUrl}/sizes/uploads/${fileId}`, { observe: 'response' });
    }

    getFileStatus(fileId: number) {
        return this.http.post(`${this.resourceUrl}/sizes/uploads/${fileId}/status`, { observe: 'response' });
    }

    downloadErrosFile(fileId: number) {
        return this.http.get(`${this.resourceUrl}/sizes/uploads/${fileId}/errors`, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
