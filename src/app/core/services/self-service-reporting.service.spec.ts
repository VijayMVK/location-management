import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { SelfServiceReportingService } from './self-service-reporting.service';
import { environment } from 'src/environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';

describe('SelfServiceReportingService', () => {
    let service: SelfServiceReportingService;
    let httpMock: HttpTestingController;

    const mockResponse = true;
    const apiUrl = environment.serverApiUrl + 'api/sm/ssr/report-notification';
    const reportsUrl = environment.serverApiUrl + 'api/sm/ssr/reports';

    beforeEach(() => {
        sessionStorage.clear();
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()]
        });

        service = TestBed.inject(SelfServiceReportingService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
        sessionStorage.clear();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should persist isNotification across service remounts until cleared', () => {
        expect(service.isNotification).toBe(false);

        service.setNotificationOn();
        expect(service.isNotification).toBe(true);

        const remountedService = TestBed.inject(SelfServiceReportingService);
        expect(remountedService.isNotification).toBe(true);

        remountedService.clearNotificationOn();
        expect(remountedService.isNotification).toBe(false);
        expect(service.isNotification).toBe(false);
    });

    it('should return notification status (no params)', () => {
        service.getNotification().subscribe(response => {
            expect(response.body).toBe(mockResponse);
        });

        const req = httpMock.expectOne(req =>
            req.method === 'GET' && req.url === apiUrl
        );

        expect(req.request.params.keys()).toHaveLength(0);
        req.flush(mockResponse);
    });

    it('should return notification status (with params)', () => {
        const params = { userId: '123' };

        service.getNotification(params).subscribe(response => {
            expect(response.body).toBe(mockResponse);
        });

        const req = httpMock.expectOne(request =>
            request.method === 'GET' &&
            request.url === apiUrl &&
            request.params.get('userId') === '123'
        );

        expect(req.request.params.has('userId')).toBe(true);
        req.flush(mockResponse);
    });

    it('should emit when refreshDownloadableReportsTable is called', () => {
        const emitSpy = jest.fn();
        service.downloadableReportsTableRefresh$.subscribe(emitSpy);

        service.refreshDownloadableReportsTable();

        expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should track pending report statuses for polling', () => {
        expect(service.hasPendingReports).toBe(false);

        service.updatePendingReports([
            { status: 'PROCESSED' },
            { status: 'FAILURE' }
        ]);
        expect(service.hasPendingReports).toBe(false);

        service.updatePendingReports([
            { status: 'PROCESSED' },
            { status: 'PENDING' }
        ]);
        expect(service.hasPendingReports).toBe(true);

        service.clearPendingReports();
        expect(service.hasPendingReports).toBe(false);

        service.updatePendingReports(null);
        expect(service.hasPendingReports).toBe(false);

        service.updatePendingReports([null as any]);
        expect(service.hasPendingReports).toBe(false);
    });

    it('should keep polling while a report is IN PROGRESS', () => {
        service.updatePendingReports([
            { status: 'PROCESSED' },
            { status: 'IN PROGRESS' }
        ]);
        expect(service.hasPendingReports).toBe(true);
    });

    it('should treat PENDING and IN PROGRESS as pending statuses', () => {
        expect(service.isPendingStatus('PENDING')).toBe(true);
        expect(service.isPendingStatus('IN PROGRESS')).toBe(true);
        expect(service.isPendingStatus('PROCESSED')).toBe(false);
        expect(service.isPendingStatus('FAILURE')).toBe(false);
        expect(service.isPendingStatus(undefined)).toBe(false);
    });

    it('markHasPendingReports should set the flag and emit resume only when transitioning from idle', () => {
        const resumeSpy = jest.fn();
        service.resumePendingPolling$.subscribe(resumeSpy);

        service.markHasPendingReports();
        expect(service.hasPendingReports).toBe(true);
        expect(resumeSpy).toHaveBeenCalledTimes(1);

        service.markHasPendingReports();
        expect(resumeSpy).toHaveBeenCalledTimes(1);
    });

    const expectStatusReq = (status: ReportStatus) =>
        httpMock.expectOne(req =>
            req.method === 'GET' &&
            req.url === reportsUrl &&
            req.params.get('status') === status &&
            req.params.get('size') === '1' &&
            req.params.get('page') === '0'
        );

    it('getNotificationIfReportsPending should query PENDING and IN PROGRESS reports and skip notification when none exist', () => {
        let result: unknown;

        service.getNotificationIfReportsPending({ timeInSeconds: 30 }).subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush({ content: [], totalElements: 0 });
        expectStatusReq(ReportStatus.IN_PROGRESS).flush({ content: [], totalElements: 0 });

        httpMock.expectNone(apiUrl);
        expect(result).toBeNull();
        expect(service.hasPendingReports).toBe(false);
    });

    it('getNotificationIfReportsPending should keep pending state when a report moves from PENDING to IN PROGRESS', () => {
        let result: unknown;

        service.getNotificationIfReportsPending({ timeInSeconds: 30 }).subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush({ content: [], totalElements: 0 });
        expectStatusReq(ReportStatus.IN_PROGRESS).flush({ content: [{ status: 'IN PROGRESS' }], totalElements: 1 });

        const notificationReq = httpMock.expectOne(req => req.method === 'GET' && req.url === apiUrl);
        notificationReq.flush(false);

        expect((result as any).body).toBe(false);
        expect(service.hasPendingReports).toBe(true);
    });

    it('getNotificationIfReportsPending should call notification when a pending report exists', () => {
        let result: unknown;

        service.getNotificationIfReportsPending({ timeInSeconds: 30 }).subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush({
            content: [{ status: 'PENDING' }],
            totalElements: 1
        });
        expectStatusReq(ReportStatus.IN_PROGRESS).flush({ content: [], totalElements: 0 });

        const notificationReq = httpMock.expectOne(req =>
            req.method === 'GET' &&
            req.url === apiUrl &&
            req.params.get('timeInSeconds') === '30'
        );
        notificationReq.flush(true);

        expect((result as any).body).toBe(true);
        expect(service.hasPendingReports).toBe(true);
    });

    it('getNotificationIfReportsPending should treat totalElements over content when deciding pending state', () => {
        let result: unknown;

        service.getNotificationIfReportsPending().subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush({
            content: [],
            totalElements: 3
        });
        expectStatusReq(ReportStatus.IN_PROGRESS).flush({ content: [], totalElements: 0 });

        const notificationReq = httpMock.expectOne(req => req.method === 'GET' && req.url === apiUrl);
        notificationReq.flush(false);

        expect((result as any).body).toBe(false);
        expect(service.hasPendingReports).toBe(true);
    });

    it('getNotificationIfReportsPending should fall back to content length when totalElements is missing', () => {
        let result: unknown;

        service.getNotificationIfReportsPending().subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush({});
        expectStatusReq(ReportStatus.IN_PROGRESS).flush({ content: [{ status: 'IN PROGRESS' }] });

        const notificationReq = httpMock.expectOne(req => req.method === 'GET' && req.url === apiUrl);
        notificationReq.flush(true);

        expect((result as any).body).toBe(true);
        expect(service.hasPendingReports).toBe(true);
    });

    it('getNotificationIfReportsPending should treat empty response bodies as no pending reports', () => {
        let result: unknown = 'not-set';

        service.getNotificationIfReportsPending().subscribe(res => {
            result = res;
        });

        expectStatusReq(ReportStatus.PENDING).flush(null);
        expectStatusReq(ReportStatus.IN_PROGRESS).flush(null);

        httpMock.expectNone(apiUrl);
        expect(result).toBeNull();
        expect(service.hasPendingReports).toBe(false);
    });
});
