import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CompanyManagementAddEditService } from './company-management-add-edit.service';
import { environment } from 'src/environments/environment';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { provideHttpClient } from '@angular/common/http';
import { ILookup } from 'app/shared/models/lookup.model';
import { IHasOpenLocationsResponseType } from 'app/core/features/company-management/models/response-types.model';

describe('CompanyManagementAddEditService - Save Methods', () => {
    let service: CompanyManagementAddEditService;
    let httpMock: HttpTestingController;
    const apiUrl = environment.serverApiUrl + 'api' + '/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [CompanyManagementAddEditService, provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(CompanyManagementAddEditService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('saveCompanyAsDraft', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company A' } as ICompanyDetails;

            service.saveCompanyAsDraft(company).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company A' } as ICompanyDetails;

            service.saveCompanyAsDraft(company, 1).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/1/draft`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    describe('saveCompanyAsApprove', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company B' } as ICompanyDetails;

            service.saveCompanyAsApprove(company).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/submitted`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company B' } as ICompanyDetails;

            service.saveCompanyAsApprove(company, 2).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/2/approve`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    describe('saveCompanyAsSubmit', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company C' } as ICompanyDetails;

            service.saveCompanyAsSubmit(company).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/pending`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company C' } as ICompanyDetails;

            service.saveCompanyAsSubmit(company, 3).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/3/submit`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    it('should call API with correct URL and params', () => {
        const mockResponse: ILookup[] = [
            { code: 'BU1', name: 'Business Unit 1' },
            { code: 'BU2', name: 'Business Unit 2' }
        ];
        const subregionCode = 'SR123';
        service.getBusinessUnits(subregionCode).subscribe(response => {
            expect(response).toEqual(mockResponse);
        });
        const req = httpMock.expectOne(
            r => r.url === `${apiUrl}/business-units/by-subregion`
        );
        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('subregionCode')).toBe(subregionCode);
        req.flush(mockResponse);
    });
    it('should get countries', () => {
        const mockCountries = [{ id: 1, name: 'Country1' }, { id: 2, name: 'Country2' }];

        service.getCountries().subscribe(res => {
            expect(res).toEqual(mockCountries);
        });

        const req = httpMock.expectOne(`${apiUrl}/location-countries`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCountries);
    });

    it('should get regions', () => {
        const countryId = 1;
        const mockResponse = { countryId, regions: [] };

        service.getRegions(countryId).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${apiUrl}/regions/countries/${countryId}`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get subregions', () => {
        const countryId = 1;
        const regionId = 2;
        const mockResponse = { countryId, subregions: [] };

        service.getSubregions(countryId, regionId).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${apiUrl}/subregions/countries/${countryId}` &&
            req.params.get('regionId') === regionId.toString()
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get divisions', () => {
        const mockDivisions = [{ id: 1, name: 'Division1' }];

        service.getDivisions().subscribe(res => {
            expect(res).toEqual(mockDivisions);
        });

        const req = httpMock.expectOne(`${apiUrl}/company/divisions`);
        expect(req.request.method).toBe('GET');
        req.flush(mockDivisions);
    });

    it('should get clusters', () => {
        const mockClusters = [{ id: 1, name: 'Cluster1' }];

        service.getClusters().subscribe(res => {
            expect(res).toEqual(mockClusters);
        });

        const req = httpMock.expectOne(`${apiUrl}/company/clusters`);
        expect(req.request.method).toBe('GET');
        req.flush(mockClusters);
    });

    it('should get currencies', () => {
        const mockCurrencies = [{ id: 1, code: 'USD' }];

        service.getCurrencies().subscribe(res => {
            expect(res).toEqual(mockCurrencies);
        });

        const req = httpMock.expectOne(`${apiUrl}/location-currencies`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCurrencies);
    });

    it('should get company statuses', () => {
        const mockStatuses = [{ id: 1, code: 'OPEN' }];

        service.getCompanyStatuses().subscribe(res => {
            expect(res).toEqual(mockStatuses);
        });

        const req = httpMock.expectOne(`${apiUrl}/enums/company-statuses`);
        expect(req.request.method).toBe('GET');
        req.flush(mockStatuses);
    });

    it('should get reporting active statuses', () => {
        const mockStatuses = [{ id: 1, code: 'ACTIVE' }];

        service.getReportingActiveStatuses().subscribe(res => {
            expect(res).toEqual(mockStatuses);
        });

        const req = httpMock.expectOne(`${apiUrl}/enums/reporting-active-statuses`);
        expect(req.request.method).toBe('GET');
        req.flush(mockStatuses);
    });

    it('should check duplicate field async', () => {
        const reqParams = { field: 'name', value: 'Test' };
        const mockResponse = { duplicate: false };

        service.checkDuplicateFieldAsync(reqParams).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(r =>
            r.url === `${apiUrl}/companies/duplicates` &&
            r.params.get('field') === 'name' &&
            r.params.get('value') === 'Test'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get history', () => {
        const reqParams = { companyId: '123' };
        const mockResponse = [{ id: 1, change: 'updated' }];

        service.getHistory(reqParams).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(r =>
            r.url === `${apiUrl}/company-history` &&
            r.params.get('companyId') === '123'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get groups', () => {
        const mockGroups = ['Group1', 'Group2'];

        service.getGroups().subscribe(res => {
            expect(res.body).toEqual(mockGroups);
        });

        const req = httpMock.expectOne(`${apiUrl}/enums/groups`);
        expect(req.request.method).toBe('GET');
        req.flush(mockGroups);
    });

    it('should get hasOpenLocations', () => {
        const mockResponse: IHasOpenLocationsResponseType = {
            hasOpenLocations: true
        };
        const id = 1;

        service.hasOpenLocations(id).subscribe(res => {
            expect(res).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${apiUrl}/companies/${id}/has-open-locations`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get company validations', () => {
        const id = 42;
        const mockValidations = { name: 'Name is required', code: 'Code already exists' } as { [key: string]: string };

        service.getCompanyValidations(id).subscribe(res => {
            expect(res).toEqual(mockValidations);
        });

        const req = httpMock.expectOne(`${apiUrl}/companies/${id}/validation-errors`);
        expect(req.request.method).toBe('GET');
        req.flush(mockValidations);
    });
});
