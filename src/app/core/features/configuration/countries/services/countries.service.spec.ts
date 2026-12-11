import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { CountriesService } from './countries.service';

describe('CountriesService', () => {
    let service: CountriesService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [CountriesService,provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(CountriesService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should GET data and return HttpResponse', () => {
        const mockData = [{ id: 1, name: 'Test' }];
        const mockParams = { page: 1 };

        service.getCountries(mockParams).subscribe(resp => {
            expect(resp.body).toEqual(mockData);
            expect(resp instanceof HttpResponse).toBe(true);
        });

        const req = httpMock.expectOne(r => r.url.includes('/configuration/countries'));
        expect(req.request.method).toBe('GET');
        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should POST new data', () => {
        const mockData = { id: 1, codeIso: 'AA' };

        service.saveNewCountry(mockData).subscribe(resp => {
            expect(resp.codeIso).toBe('AA');
        });

        const req = httpMock.expectOne(r => r.url.includes('/configuration/countries'));
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(mockData);
        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should PUT updated data using saveExistingCountry', () => {
        const mockData = {
            id: 5,
            country: { codeIso: 'AB' },
        };

        service.saveExistingCountry(mockData.id, mockData.country).subscribe(resp => {
            expect(resp.status).toBe(200);
            expect(resp.body).toEqual(mockData.country);
        });

        const req = httpMock.expectOne(r => r.url === `${service.resourceUrl}/countries/5`);

        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(mockData.country); //
        req.flush(mockData.country, { status: 200, statusText: 'OK' });
    });

    it('should GET getCountryDetails with params', () => {
        const mockBody = [{ id: 1, value: 'A' }];

        service.getCountryDetails(5).subscribe(resp => {
            expect(resp.body).toEqual(mockBody);
        });

        const req = httpMock.expectOne(r => r.url === `${service.resourceUrl}/countries/5`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBody, { status: 200, statusText: 'OK' });
    });
});














