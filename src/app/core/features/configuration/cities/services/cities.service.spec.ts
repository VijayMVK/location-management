import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { CitiesService } from './cities.service';

describe('CitiesService', () => {
    let service: CitiesService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [CitiesService,provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(CitiesService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should GET data and return HttpResponse', () => {
        const mockData = [{ id: 1, name: 'Test' }];
        const mockParams = { page: 1 };

        service.getCities(mockParams).subscribe(resp => {
            expect(resp.body).toEqual(mockData);
            expect(resp instanceof HttpResponse).toBe(true);
        });

        const req = httpMock.expectOne(r => r.url.includes('/configuration/cities'));
        expect(req.request.method).toBe('GET');
        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should POST new data using saveNewCity', () => {
        const mockData = { id: 1, name: 'AA' };

        service.saveNewCity(mockData).subscribe(resp => {
            expect(resp).toBe('AA');
        });

        const req = httpMock.expectOne(r => r.url.includes('/configuration/cities/new'));
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(mockData);
        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should PUT updated data using updateExistingCity', () => {
        const mockData = {
            id: 5,
            name: 'AB',
        };

        service.updateExistingCity(mockData).subscribe(resp => {
            expect(resp.status).toBe(200);
            expect(resp.body).toEqual(mockData);
        });

        const req = httpMock.expectOne(r => r.url === `${service.resourceUrl}/cities/update/5`);

        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(mockData); //
        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should GET getCountries', () => {
        const mockBody = [{ id: 1, value: 'A' }];

        service.getCountries(5).subscribe(resp => {
            expect(resp.body).toEqual(mockBody);
        });

        const req = httpMock.expectOne(r => r.url === `${service.resourceUrl}/countries`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBody, { status: 200, statusText: 'OK' });
    });
});














