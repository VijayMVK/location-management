import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { PaxOverviewService } from './pax-overview.service';
import { environment } from 'src/environments/environment';
import { IPaxQuarterIndicator, IPaxUploadIndicatorParameter } from 'app/shared/models/pax-configuration-selection.model';
import { ICompany } from 'app/shared/models/company.model';
import { provideHttpClient } from '@angular/common/http';

describe('PaxOverviewService', () => {
    let service: PaxOverviewService;
    let httpMock: HttpTestingController;

    const resourceUrl = `${environment.serverApiUrl}api/sm/pax`;
    const smResourceUrl = `${environment.serverApiUrl}api/sm/pax`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [PaxOverviewService,provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(PaxOverviewService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get rule aggregations summary', () => {
        const dummyResponse = { data: 'test' };
        service.getRule().subscribe(response => {
            expect(response.body).toEqual(dummyResponse);
        });

        const req = httpMock.expectOne(`${resourceUrl}/rule-aggregations/summarize`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyResponse);
    });

    it('should export data to Excel', () => {
        service.exportExcel().subscribe(response => {
            expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${resourceUrl}/exports`);
        expect(req.request.method).toBe('POST');
        expect(req.request.responseType).toBe('blob');
        req.flush(new Blob());
    });

    it('should download template', () => {
        service.downloadTemplate({ param: 'test' }).subscribe(response => {
            expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${resourceUrl}/templates`);
        expect(req.request.method).toBe('POST');
        expect(req.request.responseType).toBe('blob');
        req.flush(new Blob());
    });

    it('should upload template', () => {
        const dummyBody = {};
        service.uploadTemplate({ param: 'test' }, dummyBody).subscribe(response => {
            expect(response.body).toBe(1);
        });
        const req = httpMock.expectOne(`${resourceUrl}/upload?param=test`);
        expect(req.request.method).toBe('POST');
        req.flush(1);
    });

    it('should process uploaded file', () => {
        service.processUploadedFile(1).subscribe(response => {
            expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${resourceUrl}/process/1`);
        expect(req.request.method).toBe('POST');
        req.flush({});
    });

    it('should get file status', () => {
        service.getFileStatus(1).subscribe(response => {
            expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${resourceUrl}/status/1`);
        expect(req.request.method).toBe('POST');
        req.flush({});
    });

    it('should download errors file', () => {
        service.downloadErrorsFile(1).subscribe(response => {
            expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${resourceUrl}/download-error-file/1`);
        expect(req.request.method).toBe('GET');
        expect(req.request.responseType).toBe('blob');
        req.flush(new Blob());
    });

    it('should get table countries', () => {
        const dummyResponse = { data: 'test' };
        service.getTableCountries().subscribe(response => {
            expect(response.body).toEqual(dummyResponse);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/countries`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyResponse);
    });

    it('should get table companies', () => {
        const dummyCompanies = [{ name: 'Company A' }];
        service.getTableCompanies().subscribe(response => {
            expect(response.body).toEqual(dummyCompanies);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/companies`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyCompanies);
    });

    it('should get operations', () => {
        const dummyOperations = [{ operation: 'Operation A' }];
        service.getOperations().subscribe(response => {
            expect(response.body).toEqual(dummyOperations);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/operations`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyOperations);
    });

    it('should get terminals', () => {
        const dummyTerminals = [{ terminal: 'Terminal A' }];
        service.getTerminals().subscribe(response => {
            expect(response.body).toEqual(dummyTerminals);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/terminals`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTerminals);
    });

    it('should get stores', () => {
        const dummyStores = [{ store: 'Store A' }];
        service.getStores().subscribe(response => {
            expect(response.body).toEqual(dummyStores);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/locations`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyStores);
    });

    it('should get pax by destination', () => {
        const dummyPaxData = [{ destination: 'Destination A' }];
        service.getPaxByDestination().subscribe(response => {
            expect(response.body).toEqual(dummyPaxData);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data/by-destination`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyPaxData);
    });

    it('should get pax upload indicators', () => {
        const dummyIndicators: IPaxQuarterIndicator[] = [{ year: 2024, company: <ICompany>{}, month: 2, indicator: true, indicatorType: '' }];
        const params: IPaxUploadIndicatorParameter = { type: 'test', companyIds: [1, 2] };
    
        service.getPaxUploadIndicators(params).subscribe(response => {
            expect(response).toEqual(dummyIndicators);
        });
    
        const req = httpMock.expectOne(`${smResourceUrl}/upload-indicators?type=test&companyIds=1,2`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyIndicators);
    });
    

    it('should save pax upload indicators', () => {
        const payload: IPaxQuarterIndicator[] = [{ year: 2024, company: <ICompany>{}, month: 2, indicator: true, indicatorType: '' }];

        service.savePaxUploadIndicators(payload).subscribe(response => {
            expect(response).toEqual(payload);
        });

        const req = httpMock.expectOne(`${smResourceUrl}/upload-indicators`);
        expect(req.request.method).toBe('PUT');
        req.flush(payload);
    });
});
