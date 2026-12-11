import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { DownloadableReportsService } from 'app/core/features/self-service-reporting/services/downloadable-reports.service';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { createRequestOption } from 'app/shared/utils/request-util';
import { Observable, of, Subject } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';

@Injectable({
    providedIn: 'root'
})
export class SelfServiceReportingService {
    private readonly http = inject(HttpClient);
    private readonly downloadableReportsService = inject(DownloadableReportsService);
    private readonly downloadableReportsTableRefresh = new Subject<void>();
    private readonly resumePendingPolling = new Subject<void>();
    private readonly notificationStorageKey = LOCATION_SESSION_STORAGE.SSR_DOWNLOADABLE_REPORTS_NOTIFICATION;
    private hasPendingReportsFlag = false;

    public resourceUrl = environment.serverApiUrl + 'api';
    readonly downloadableReportsTableRefresh$ = this.downloadableReportsTableRefresh.asObservable();
    readonly resumePendingPolling$ = this.resumePendingPolling.asObservable();

    get isNotification(): boolean {
        return sessionStorage.getItem(this.notificationStorageKey) === 'true';
    }

    get hasPendingReports(): boolean {
        return this.hasPendingReportsFlag;
    }

    private setNotificationPersisted(): void {
        sessionStorage.setItem(this.notificationStorageKey, 'true');
    }

    private clearNotificationPersisted(): void {
        sessionStorage.removeItem(this.notificationStorageKey);
    }

    setNotificationOn(): void {
        this.setNotificationPersisted();
    }

    clearNotificationOn(): void {
        this.clearNotificationPersisted();
    }

    refreshDownloadableReportsTable(): void {
        this.downloadableReportsTableRefresh.next();
    }

    updatePendingReports(reports: { status?: ReportStatus | string }[] | null | undefined): void {
        this.hasPendingReportsFlag = (reports ?? []).some(report => this.isPendingStatus(report?.status));
    }

    markHasPendingReports(): void {
        const wasPending = this.hasPendingReportsFlag;
        this.hasPendingReportsFlag = true;
        if (!wasPending) {
            this.resumePendingPolling.next();
        }
    }

    clearPendingReports(): void {
        this.hasPendingReportsFlag = false;
    }

    isPendingStatus(status?: ReportStatus | string): boolean {
        return status === ReportStatus.PENDING || status === ReportStatus.IN_PROGRESS;
    }

    private hasReportsInResponse(resp: HttpResponse<unknown>): boolean {
        const body = resp.body as { content?: unknown[]; totalElements?: number } | null;
        const totalElements = body?.totalElements;
        if (typeof totalElements === 'number') {
            return totalElements > 0;
        }
        return (body?.content ?? []).length > 0;
    }

    private syncPendingFlagFromResponses(responses: HttpResponse<unknown>[]): void {
        this.hasPendingReportsFlag = responses.some(resp => this.hasReportsInResponse(resp));
    }

    getNotificationIfReportsPending(notificationParam?: any): Observable<HttpResponse<boolean> | null> {
        return this.downloadableReportsService.getPendingReports().pipe(
            map(responses => {
                this.syncPendingFlagFromResponses(responses);
                return responses;
            }),
            switchMap(() => {
                if (!this.hasPendingReportsFlag) {
                    return of(null);
                }
                return this.getNotification(notificationParam);
            })
        );
    }

    getNotification(param?: any): Observable<HttpResponse<boolean>> {
        const options = createRequestOption(param);
        return this.http.get<boolean>(`${this.resourceUrl}/sm/ssr/report-notification`, { params: options, observe: 'response' });
    }
}