import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PaxConfigurationService } from './pax-configuration.service';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { IOperation } from 'app/shared/models/operation.model';
import { IVersion } from 'app/shared/models/version.model';


describe('PaxConfigurationService', () => {
    let service: PaxConfigurationService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [PaxConfigurationService,provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(PaxConfigurationService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get subregions', () => {
        const expectedResponse: IRegion[] = [{ id: 1, shortName: 'Region 1' }, { id: 2, shortName: 'Region 2' }];

        service.getSubregions().subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/subregions`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get countries by subregion', () => {
        const expectedResponse: ICountry[] = [{ id: 1, name: 'Country 1' }];

        service.getCountriesBySubregion({ subregionId: 1 }).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/countries?subregionId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get companies by country', () => {
        const expectedResponse: ICompany[] = [{ id: 1, name: 'Company 1' }];

        service.getCompaniesByCountry({ countryId: 1 }).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/companies?countryId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get operations by company', () => {
        const expectedResponse: IOperation[] = [{ id: 1, name: 'Operation 1' }];

        service.getOperationsByCompany({ companyId: 1 }).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/operations?companyId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get versions', () => {
        const expectedResponse: IVersion[] = [{ id: 1, name: 'Version 1' }];

        service.getVersions({}).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/rule-versions`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should save version', () => {
        const paxRule = { id: 1, name: 'Pax Rule 1' };
        const expectedResponse = new HttpResponse({ status: 200 });

        service.saveVersion(paxRule).subscribe(response => {
            expect(response.status).toBe(200);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/rule/save`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(paxRule);
        req.event(expectedResponse);
    });

        it('should get operations by country', () => {
        const expectedResponse: IOperation[] = [{ id: 1, name: 'Operation 1' }];
        const params = { countryId: 1, subregionId: 2 };

        service.getOperationsByCountry(params).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/country-operations?countryId=1&subregionId=2`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should check for versions and return boolean', () => {
        const params = { operationId: 1 };

        service.checkForVersions(params).subscribe(response => {
            expect(response).toBe(true);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/any-rule-versions?operationId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(true);
    });

    it('should get rule aggregations by version id and params', () => {
        const versionId = 10;
        const params = { operationId: 1 };
        const expectedResponse = [{ id: 1, name: 'Agg 1' }];

        service.getRuleAggregations(params, versionId).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/rule-aggregations/10?operationId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get new rule aggregations', () => {
        const params = { countryId: 1 };
        const expectedResponse = [{ id: 1, name: 'New Agg 1' }];

        service.getNewRuleAggregations(params).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/rule-aggregations/new?countryId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

    it('should get stores', () => {
        const params = { regionId: 1 };
        const expectedResponse = [{ id: 1, name: 'Store 1' }];

        service.getStores(params).subscribe(response => {
            expect(response.body).toEqual(expectedResponse);
        });

        const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/pax/locationsSelection?regionId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedResponse);
    });

});
