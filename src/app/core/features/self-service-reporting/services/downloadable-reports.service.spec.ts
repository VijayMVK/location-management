import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { DownloadableReportsService } from './downloadable-reports.service';
import { environment } from 'src/environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('DownloadableReportsService', () => {
    let service: DownloadableReportsService;
    let httpMock: HttpTestingController;
    const baseUrl = `${environment.serverApiUrl}api`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [DownloadableReportsService,provideHttpClient(), provideHttpClientTesting()]
        });

        service = TestBed.inject(DownloadableReportsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should call getDownloadableReports with query params', () => {
        const params = { key: 'value' };

        service.getDownloadableReports(params).subscribe(res => {
            expect(res.body).toEqual([{ id: 'op1' }]);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports` &&
            req.params.get('key') === 'value'
        );

        expect(req.request.method).toBe('GET');
        req.flush([{ id: 'op1' }]);
    });

    it('should call getDownloadableReports with default params when none are provided', () => {
        service.getDownloadableReports().subscribe();

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports` &&
            req.params.get('size') === '20' &&
            req.params.get('page') === '0' &&
            req.params.get('sort') === 'requestedAt,desc'
        );

        expect(req.request.method).toBe('GET');
        req.flush({ content: [] });
    });

    it('should call getPendingReports for PENDING and IN PROGRESS statuses with size 1', () => {
        let result: unknown[] | undefined;
        service.getPendingReports().subscribe(res => (result = res));

        const expectStatusReq = (status: string) =>
            httpMock.expectOne(req =>
                req.url === `${baseUrl}/sm/ssr/reports` &&
                req.params.get('status') === status &&
                req.params.get('size') === '1' &&
                req.params.get('page') === '0' &&
                req.params.get('sort') === 'requestedAt,desc'
            );

        const pendingReq = expectStatusReq('PENDING');
        const inProgressReq = expectStatusReq('IN PROGRESS');

        expect(pendingReq.request.method).toBe('GET');
        expect(inProgressReq.request.method).toBe('GET');
        pendingReq.flush({ content: [], totalElements: 0 });
        inProgressReq.flush({ content: [], totalElements: 1 });

        expect(result).toHaveLength(2);
    });

    it('should call downloadableReportsPreview with POST and blob response', () => {
        const id = 'report-123';
        const params = { type: 'summary' };

        service.downloadableReportsPreview(id, params).subscribe(res => {
            expect(res.body).toBeInstanceOf(Blob);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports/${id}` &&
            req.params.get('type') === 'summary'
        );

        expect(req.request.method).toBe('POST');
        expect(req.request.responseType).toBe('blob');
        expect(req.request.body).toEqual(params);

        req.flush(new Blob(['mock-blob-content']));
    });
});
