import { provideHttpClientTesting, HttpTestingController } from "@angular/common/http/testing";
import { TransitLocationsService } from "./transit-locations.service";
import { environment } from "src/environments/environment";
import { TestBed } from "@angular/core/testing";
import { ITransitLocationRow } from "app/core/features/configuration/transit-locations/models/transit-location-table-row.model";
import { ITerminal } from "app/shared/models/terminal.model";
import { ITransitLocation } from "app/core/features/configuration/shared/models/transit-location.model";
import { IManagementCountry } from 'app/shared/models/country.model';
import { ICity } from "app/shared/models/city.model";
import { HttpResponse, provideHttpClient } from "@angular/common/http";

describe('Transit Locations Service', () => {
    let service: TransitLocationsService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [TransitLocationsService, provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(TransitLocationsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should instantiate service', () => {
        expect(service).toBeTruthy();
    });

    it('should get transit locations using GET method', () => {
        const transitLocationTableRows: ITransitLocationRow[] = [{ id: 1 }];
        service.getTransitLocations({}).subscribe(resp => {
            expect(resp).toEqual(transitLocationTableRows);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations`);
        expect(req.request.method).toBe('GET');
        req.flush(transitLocationTableRows);
    });

    it('should get terminals using GET method', () => {
        const terminals: ITerminal[] = [{ id: 1 }];
        service.getTerminals(5).subscribe(resp => {
            expect(resp).toEqual(terminals);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations/${5}/terminals`);
        expect(req.request.method).toBe('GET');
        req.flush(terminals);
    });

    it('should export excel transit locations using POST method', () => {
        const response = new Blob();
        service.exportExcelTransitLocations({}).subscribe(resp => {
            expect(resp).toEqual(response);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations/export`);
        expect(req.request.method).toBe('POST');
        req.flush(response);
    });

    it('should export excel transit locations and terminals using POST method', () => {
        const response = new Blob();
        service.exportExcelTransitLocationsAndTerminals({}).subscribe(resp => {
            expect(resp).toEqual(response);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations/export-terminals`);
        expect(req.request.method).toBe('POST');
        req.flush(response);
    });

    it('should save new transit location using POST method', () => {
        const response: ITransitLocation = { id: 1 };
        service.saveNewTransitLocation({}).subscribe(resp => {
            expect(resp).toEqual(response);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations`);
        expect(req.request.method).toBe('POST');
        req.flush(response);
    });

    it('should save existing transit location using POST method', () => {
        const response: ITransitLocation = { id: 1 };
        service.saveExistingTransitLocation(1, {}).subscribe(resp => {
            expect(resp).toEqual(response);
        });
        const req = httpMock.expectOne(`${resourceUrl}/transit-locations/${1}`);
        expect(req.request.method).toBe('PUT');
        req.flush(response);
    });

    it('should get countries using GET method', () => {
        const response: IManagementCountry = { id: 1 };
        service.getCountries({}).subscribe(resp => {
            expect(resp).toEqual(response);
        });
        const req = httpMock.expectOne(`${resourceUrl}/configuration/countries`);
        expect(req.request.method).toBe('GET');
        req.flush(response);
    });

    it('should retrieve cities using GET', () => {
        const params = { country: 'USA' };
        const expectedCities: ICity[] = [{ id: 1 }, { id: 2 }];

        service.getCities(params).subscribe((response: HttpResponse<ICity[]>) => {
            expect(response.body).toEqual(expectedCities);
        });

        const req = httpMock.expectOne(`${resourceUrl}/configuration/cities/by-country?country=USA`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedCities);
    });

    it('should retrieve all cities by country using GET', () => {
        const params = { country: 'USA' };
        const expectedCities: ICity[] = [{ id: 1 }, { id: 2 }];

        service.getAllCitiesByCountry(params).subscribe((response: HttpResponse<ICity[]>) => {
            expect(response.body).toEqual(expectedCities);
        });

        const req = httpMock.expectOne(`${resourceUrl}/country-cities?country=USA`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedCities);
    });

    it('should retrieve the next terminal code using GET', () => {
        const terminalId = 1;
        const expectedCode = 12345;

        service.getNextTerminalCode(terminalId).subscribe((code: number) => {
            expect(code).toBe(expectedCode);
        });

        const req = httpMock.expectOne(`${resourceUrl}/terminals/${terminalId}/codes`);
        expect(req.request.method).toBe('GET');
        req.flush(expectedCode);
    });

    it('should create a new terminal using POST', () => {
        const newTerminal: ITerminal = { id: 1, name: 'Terminal 1' };

        service.createNewTerminal(newTerminal).subscribe((response: HttpResponse<ITerminal>) => {
            expect(response.body).toEqual(newTerminal);
        });

        const req = httpMock.expectOne(`${resourceUrl}/terminals`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(newTerminal);
        req.flush(newTerminal);
    });

    it('should update an existing terminal using PUT', () => {
        const terminalId = 1;
        const updatedTerminal: ITerminal = { id: 1, name: 'Updated Terminal' };

        service.updateExistingTerminal(terminalId, updatedTerminal).subscribe((response: HttpResponse<ITerminal>) => {
            expect(response.body).toEqual(updatedTerminal);
        });

        const req = httpMock.expectOne(`${resourceUrl}/terminals/${terminalId}`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(updatedTerminal);
        req.flush(updatedTerminal);
    });
});













