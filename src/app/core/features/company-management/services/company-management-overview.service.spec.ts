import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CompanyManagementOverviewService } from './company-management-overview.service';
import { environment } from 'src/environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('CompanyManagementOverviewService', () => {
    let service: CompanyManagementOverviewService;
    let httpMock: HttpTestingController;
    const apiUrl = environment.serverApiUrl + 'api/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [CompanyManagementOverviewService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(CompanyManagementOverviewService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should call filterCompanies and return company list with HttpResponse', () => {
        const mockReq = { search: 'test' };
        const mockResponseBody = [{ id: 1, name: 'Company 1' }];
        service.filterCompanies(mockReq).subscribe(response => {
            expect(response.body).toEqual(mockResponseBody);
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(request =>
            request.url === `${apiUrl}/companies/filtered` &&
            request.params.get('search') === 'test'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponseBody, { status: 200, statusText: 'OK' });
    });

    it('should call getKpiInfo and return KPI info with HttpResponse', () => {
        const mockResponseBody = { totalCompanies: 5, activeCompanies: 3 };

        service.getKpiInfo().subscribe(response => {
            expect(response.body).toEqual(mockResponseBody);
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(`${apiUrl}/companies/aggregations`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponseBody, { status: 200, statusText: 'OK' });
    });

    it('should call exportStandardView and return blob response', () => {
        const mockReq = { format: 'csv' };
        const mockBlob = new Blob(['data'], { type: 'text/csv' });

        service.exportStandardView(mockReq).subscribe(response => {
            expect(response.body).toEqual(mockBlob);
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(request =>
            request.url === `${apiUrl}/companies/exports/standard` &&
            request.params.get('format') === 'csv'
        );
        expect(req.request.method).toBe('GET');
        expect(req.request.responseType).toBe('blob');
        req.flush(mockBlob, { status: 200, statusText: 'OK' });
    });

    it('should call exportDetailedView and return blob response', () => {
        const mockReq = { format: 'xlsx' };
        const mockBlob = new Blob(['data'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        service.exportDetailedView(mockReq).subscribe(response => {
            expect(response.body).toEqual(mockBlob);
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(request =>
            request.url === `${apiUrl}/companies/exports/detailed` &&
            request.params.get('format') === 'xlsx'
        );
        expect(req.request.method).toBe('GET');
        expect(req.request.responseType).toBe('blob');
        req.flush(mockBlob, { status: 200, statusText: 'OK' });
    });

    it('should call getLocationsByCompanyAndStatus and return locations with HttpResponse', () => {
        const mockReq = { companyId: 5 };
        const mockResponseBody = [
            { id: 1, name: 'Location1' },
            { id: 2, name: 'Location2' }
        ];

        service.getLocationsByCompanyAndStatus(mockReq).subscribe(response => {
            expect(response.body).toEqual(mockResponseBody);
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(request =>
            request.url === `${apiUrl}/locationsByCompanyAndStatus` &&
            request.params.get('companyId') === '5'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponseBody, { status: 200, statusText: 'OK' });
    });
});
