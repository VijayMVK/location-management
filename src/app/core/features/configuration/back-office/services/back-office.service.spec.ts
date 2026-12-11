import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { BackOfficeService } from './back-office.service';
import { IBranch } from 'app/shared/models/branch.model';
import { ICompany } from 'app/shared/models/company.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { IManagementBackOffice } from 'app/shared/models/back-office.model';
import { environment } from 'src/environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { Page } from 'app/shared/models/page.model';

describe('BackOfficeService', () => {
    let service: BackOfficeService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api/sm/configuration';

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [BackOfficeService, provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(BackOfficeService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get back offices', () => {
        const backendPage = {
            content: [
                {
                    id: 1,
                    code: 'AADEBR001',
                    codeSmall: '001',
                    name: 'BackOffice1',
                    countryCodeIso: 'DE',
                    countryName: 'Germany',
                    branchCode: 'BR001',
                    branchName: 'Berlin Downtown',
                    companyCode: 'AA',
                    companyName: 'Alpha Avolta'
                }
            ],
            totalPages: 1,
            totalElements: 1,
            last: true,
            first: true,
            numberOfElements: 1,
            size: 20,
            number: 0,
            empty: false
        } as Page<any>;

        service.getBackOffice({ page: 0, size: 20 }).subscribe((resp) => {
            expect(resp.totalElements).toBe(1);
            expect(resp.content).toEqual([
                {
                    id: 1,
                    code: '001',
                    codeSmall: '001',
                    name: 'BackOffice1',
                    country: {
                        codeIso: 'DE',
                        name: 'Germany',
                        label: 'DE - Germany'
                    },
                    branch: {
                        code: 'BR001',
                        name: 'Berlin Downtown',
                        label: 'BR001 - Berlin Downtown'
                    },
                    company: {
                        code: 'AA',
                        name: 'Alpha Avolta',
                        label: 'AA - Alpha Avolta'
                    },
                    backOffice: {
                        code: '001',
                        name: 'BackOffice1',
                        label: '001 - BackOffice1'
                    },
                    label: '001 - BackOffice1'
                }
            ] as IManagementBackOffice[]);
        });

        const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${resourceUrl}/back-offices`);
        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('page')).toBe('0');
        expect(req.request.params.get('size')).toBe('20');
        req.flush(backendPage);
    });

    it('should get companies by country', () => {
        const mockCompanies: ICompany[] = [{ id: 1, name: 'Company1' }];
        service.getCompaniesByCountry({}).subscribe((resp) => {
            expect(resp.body).toEqual(mockCompanies);
        });
        const req = httpMock.expectOne(`${resourceUrl}/companies`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCompanies);
    });

    it('should get branches company', () => {
        const mockBranches: IBranch[] = [{ id: 1, name: 'Branch1' }];
        service.getBranchesCompany({}).subscribe((resp) => {
            expect(resp).toEqual(mockBranches);
        });
        const req = httpMock.expectOne(`${resourceUrl}/branch-location`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBranches);
    });

    it('should get back office code', () => {
        const mockBackOfficeCode = 'BackOfficeCode1';
        service.getBackOfficeCode({}).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOfficeCode);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/code`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBackOfficeCode);
    });

    it('should get back office details', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1' };
        service.getBackOfficeDetails(1).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBackOffice);
    });

    it('should save new back office', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1' };
        service.saveNewBackOffice(mockBackOffice).subscribe((resp) => {
            expect(resp).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices`);
        expect(req.request.method).toBe('POST');
        req.flush(mockBackOffice);
    });

    it('should update back office', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1Updated' };
        service.saveExistingBackOffice(1, mockBackOffice).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/1`);
        expect(req.request.method).toBe('PUT');
        req.flush(mockBackOffice);
    });

    it('should export excel', () => {
        const mockExcelBlob = new Blob([''], { type: 'application/vnd.ms-excel' });
        service.exportExcel({}, []).subscribe((resp) => {
            expect(resp.body).toEqual(mockExcelBlob);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/exports`);
        expect(req.request.method).toBe('GET');
        req.flush(mockExcelBlob);
    });

});













