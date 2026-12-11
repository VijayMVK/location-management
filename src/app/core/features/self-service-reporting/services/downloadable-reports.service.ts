import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';
import { IOperation } from 'app/shared/models/operation.model';
import { forkJoin, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class DownloadableReportsService {
    private readonly http = inject(HttpClient);
    private readonly defaultReportsParams = { size: 20, page: 0, sort: ['requestedAt,desc'] };
    private readonly activeReportStatuses = [ReportStatus.PENDING, ReportStatus.IN_PROGRESS];
    private readonly pendingReportsParams = {
        size: 1,
        page: 0,
        sort: ['requestedAt,desc']
    };

    public resourceUrl = environment.serverApiUrl + 'api';

    getDownloadableReports(params?: any): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(params ?? this.defaultReportsParams);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/sm/ssr/reports`, { params: options, observe: 'response' });
    }

    getPendingReports(): Observable<HttpResponse<IOperation[]>[]> {
        return forkJoin(
            this.activeReportStatuses.map(status => this.getDownloadableReports({ ...this.pendingReportsParams, status }))
        );
    }

    downloadableReportsPreview(id: string, params: any) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sm/ssr/reports/${id}`, params, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
