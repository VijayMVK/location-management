import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { OperationsService } from "./operations.service";
import { IOperation } from "app/shared/models/operation.model";
import { IManagementOperation } from "app/core/features/configuration/operations/models/operation-management.model";
import { ICompany } from 'app/shared/models/company.model';
import { ITransitLocation } from "app/core/features/configuration/shared/models/transit-location.model";
import { provideHttpClient } from "@angular/common/http";

describe('Transit Locations Service', () => {
    let service: OperationsService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [OperationsService, provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(OperationsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should instantiate service', () => {
        expect(service).toBeTruthy();
    });

    it('should get operations', () => {
        const mockOperations: IOperation[] = [{ id: 1 }];
        service.getOperations({}).subscribe(resp => {
            expect(resp.body).toEqual(mockOperations);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations`);
        expect(req.request.method).toBe('GET');
        req.flush(mockOperations);
    });

    it('should get operation details', () => {
        const mockOperationDetails: IManagementOperation = { id: 1 };
        service.getOperationDetails(1).subscribe(resp => {
            expect(resp).toEqual(mockOperationDetails);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations/1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockOperationDetails);
    });

    it('should get paged companies by country', () => {
        const mockCompanies: ICompany[] = [{ id: 1 }];
        service.getPagedCompaniesByCountry({}).subscribe(resp => {
            expect(resp.body).toEqual(mockCompanies);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/companies-by-country`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCompanies);
    });

    it('should get all companies by country', () => {
        const mockCompanies: ICompany[] = [{ id: 1 }];
        service.getAllCompaniesByCountry({}).subscribe(resp => {
            expect(resp.body).toEqual(mockCompanies);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/all-companies-by-country`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCompanies);
    });

    it('should get transit locations by country', () => {
        const mockTransitLocations: ITransitLocation[] = [{ id: 1 }];
        service.getTransitLocationsByCountry({}).subscribe(resp => {
            expect(resp.body).toEqual(mockTransitLocations);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/transit-locations/by-country`);
        expect(req.request.method).toBe('GET');
        req.flush(mockTransitLocations);
    });

    it('should save a new operation', () => {
        const mockOperation: IManagementOperation = { id: 1 };
        service.saveNewOperation(mockOperation).subscribe(resp => {
            expect(resp.body).toEqual(mockOperation);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations/new`);
        expect(req.request.method).toBe('POST');
        req.flush(mockOperation);
    });

    it('should save an existing operation', () => {
        const mockOperation: IManagementOperation = { id: 1 };
        service.saveExistingOperation(1, mockOperation).subscribe(resp => {
            expect(resp.body).toEqual(mockOperation);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations/update/1`);
        expect(req.request.method).toBe('PUT');
        req.flush(mockOperation);
    });

    it('should create a new transit location', () => {
        const mockTransitLocation: ITransitLocation = { id: 1 };
        service.createNewTransitLocation({}).subscribe(resp => {
            expect(resp.body).toEqual(mockTransitLocation);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/transit-locations/add-transit-location-to-operation`);
        expect(req.request.method).toBe('POST');
        req.flush(mockTransitLocation);
    });

    it('should export operations to Excel', () => {
        const mockResponse = new Blob(['mock data']);
        service.exportExcelOperations({}).subscribe(resp => {
            expect(resp.body).toEqual(mockResponse);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations/export`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should export transit locations to Excel', () => {
        const mockResponse = new Blob(['mock data']);
        service.exportExcelOperationsTransitLocations({}).subscribe(resp => {
            expect(resp.body).toEqual(mockResponse);
        });
        const req = httpMock.expectOne(`${service.resourceUrl}/configuration/operations/export-transit-locations`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
      });
});













