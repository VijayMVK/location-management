import { TestBed } from '@angular/core/testing';
import { LocationManagementAddEditService } from './location-management-add-edit.service';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { HttpParams, HttpResponse, provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IBackOffice } from 'app/shared/models/back-office.model';
import { createRequestOption } from 'app/shared/utils/request-util';

describe('LocationManagementAddEditService', () => {
    let service: LocationManagementAddEditService;
    let httpMock: HttpTestingController;
    let http: any;

    const baseUrl = environment.serverApiUrl + 'api' + '/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [LocationManagementAddEditService,provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(LocationManagementAddEditService);
        httpMock = TestBed.inject(HttpTestingController);
        http = { get: jest.fn(), put: jest.fn() };
    });

    it('should retrieve location details and cache the result', () => {
        const dummyData = { id: 1 } as ILocationDetails;

        service.getLocationDetails(1).subscribe(res => {
            expect(res).toEqual(dummyData);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-details/1`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyData);
        service.getLocationDetails(1).subscribe(res => {
            expect(res).toEqual(dummyData);
        });

        httpMock.expectNone(`${baseUrl}/location-details/1`);
    });

    it('should remove cache on error when retrieving location details', () => {
        service.getLocationDetails(2).subscribe({
            error: error => expect(error.status).toBe(500),
        });

        const req = httpMock.expectOne(`${baseUrl}/location-details/2`);
        req.flush({}, { status: 500, statusText: 'Error' });
        service.getLocationDetails(2).subscribe({
            error: error => expect(error.status).toBe(500),
        });

        const retry = httpMock.expectOne(`${baseUrl}/location-details/2`);
        retry.flush({}, { status: 500, statusText: 'Error' });
    });

    it('should clear location details cache', () => {
        service['locationDetailsCache'].set(5, {} as any);
        service.clearLocationDetailsCache(5);
        expect(service['locationDetailsCache'].has(5)).toBe(false);
    });

    it('should cache getBackOffices and avoid duplicate calls', () => {
        const backOffices: IBackOffice[] = [{ id: 1 }] as any;
        const reqParams = { key: 'value' };

        service.getBackOffices(reqParams).subscribe(res => {
            expect(res).toEqual(backOffices);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-back-office?key=value`);
        expect(req.request.method).toBe('GET');
        req.flush(backOffices);

        service.getBackOffices(reqParams).subscribe(res => {
            expect(res).toEqual(backOffices);
        });

        httpMock.expectNone(`${baseUrl}/location-back-office?key=value`);
    });

    it('should remove backOffice cache on error', () => {
        const params = { key: 'error' };

        service.getBackOffices(params).subscribe({
            error: err => expect(err.status).toBe(500),
        });

        const req = httpMock.expectOne(`${baseUrl}/location-back-office?key=error`);
        req.flush({}, { status: 500, statusText: 'Server error' });
        service.getBackOffices(params).subscribe({
            error: err => expect(err.status).toBe(500),
        });

        const retry = httpMock.expectOne(`${baseUrl}/location-back-office?key=error`);
        retry.flush({}, { status: 500, statusText: 'Server error' });
    });

    it('should save new location as draft', () => {
        const payload = { name: 'test' } as ILocationDetails;

        service.saveNewLocationAsDraft(payload).subscribe(res => {
            expect(res.body).toEqual({ success: true });
        });

        const req = httpMock.expectOne(`${baseUrl}/location-draft`);
        expect(req.request.method).toBe('POST');
        req.flush({ success: true });
    });

    it('should save existing location as draft', () => {
        const payload = { name: 'draft' } as ILocationDetails;

        service.saveExistingLocationAsDraft(3, payload).subscribe(res => {
            expect(res.body).toEqual({ id: 3 });
        });

        const req = httpMock.expectOne(`${baseUrl}/location/draft/3`);
        expect(req.request.method).toBe('PUT');
        req.flush({ id: 3 });
    });

    it('should save new location as pending approval', () => {
        const payload = { status: 'pending' } as ILocationDetails;

        service.saveNewLocationAsPendingApproval(payload).subscribe(res => {
            expect(res.body).toEqual({ status: 'pending' });
        });

        const req = httpMock.expectOne(`${baseUrl}/location-pending`);
        expect(req.request.method).toBe('POST');
        req.flush({ status: 'pending' });
    });

    it('should save existing location as pending approval', () => {
        const payload = { id: 7 } as ILocationDetails;

        service.saveExistingLocationAsPendingApproval(7, payload).subscribe(res => {
            expect(res.body).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/location/submit/7`);
        expect(req.request.method).toBe('PUT');
        req.flush(payload);
    });

    it('should save new location as submitted', () => {
        const payload = { id: 4 } as ILocationDetails;

        service.saveNewLocationAsSubmitted(payload).subscribe(res => {
            expect(res.body).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-submitted`);
        expect(req.request.method).toBe('POST');
        req.flush(payload);
    });

    it('should save existing location as submitted', () => {
        const payload = { id: 9 } as ILocationDetails;

        service.saveExistingLocationAsSubmitted(9, payload).subscribe(res => {
            expect(res.body).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/location/approve/9`);
        expect(req.request.method).toBe('PUT');
        req.flush(payload);
    });

    it('should reject location with params', () => {
        const id = 6;
        const params = { reason: 'duplicate' };

        service.rejectLocation(id, params).subscribe(res => {
            expect(res.body).toEqual({ id });
        });

        const req = httpMock.expectOne(`${baseUrl}/location/reject/6?reason=duplicate`);
        expect(req.request.method).toBe('PUT');
        req.flush({ id });
    });

    it('should build cache key correctly', () => {
        const params = new HttpParams()?.set('b', '2')?.set('a', '1');
        const result = service['buildCacheKeyFromParams'](params);
        expect(result).toBe('a=1&b=2');
    });

    it('should save existing location as draft and clear cache', () => {
        const payload = { name: 'draft' } as ILocationDetails;
        const spy = jest.spyOn(service, 'clearLocationDetailsCache');

        service.saveExistingLocationAsDraft(3, payload).subscribe(res => {
            expect(res.body).toEqual({ id: 3 });
        });

        const req = httpMock.expectOne(`${baseUrl}/location/draft/3`);
        expect(req.request.method).toBe('PUT');
        req.flush({ id: 3 });

        expect(spy).toHaveBeenCalledWith(3);
    });

    it('should save existing location as pending approval and clear cache', () => {
        const payload = { id: 7 } as ILocationDetails;
        const spy = jest.spyOn(service, 'clearLocationDetailsCache');

        service.saveExistingLocationAsPendingApproval(7, payload).subscribe(res => {
            expect(res.body).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/location/submit/7`);
        expect(req.request.method).toBe('PUT');
        req.flush(payload);

        expect(spy).toHaveBeenCalledWith(7);
    });

    it('should save existing location as submitted and clear cache', () => {
        const payload = { id: 9 } as ILocationDetails;
        const spy = jest.spyOn(service, 'clearLocationDetailsCache');

        service.saveExistingLocationAsSubmitted(9, payload).subscribe(res => {
            expect(res.body).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/location/approve/9`);
        expect(req.request.method).toBe('PUT');
        req.flush(payload);

        expect(spy).toHaveBeenCalledWith(9);
    });

    it('should reject location and clear cache', () => {
        const id = 6;
        const params = { reason: 'duplicate' };
        const spy = jest.spyOn(service, 'clearLocationDetailsCache');

        service.rejectLocation(id, params).subscribe(res => {
            expect(res.body).toEqual({ id });
        });

        const req = httpMock.expectOne(`${baseUrl}/location/reject/6?reason=duplicate`);
        expect(req.request.method).toBe('PUT');
        req.flush({ id });

        expect(spy).toHaveBeenCalledWith(id);
    });

    it('getCountries should call correct endpoint and return ICountry[]', done => {
        const req = { page: 2 };
        const mockResp = [{ id: 1, name: 'A' }];
        http.get.mockReturnValue(of(mockResp));

        service.getCountries(req).subscribe(result => {
            expect(http.get).toHaveBeenCalledWith(
                `${baseUrl}/cluster-countries`,
                { params: createRequestOption(req) }
            );
            expect(result).toEqual(mockResp);
        });
        done();
    });

    it('getAllBrandIds should call correct endpoint and return number[]', done => {
        const mockIds = [10, 20, 30];
        http.get.mockReturnValue(of(mockIds));

        service.getAllBrandIds().subscribe(ids => {
            expect(http.get).toHaveBeenCalledWith(`${baseUrl}brands/ids`);
            expect(ids).toEqual(mockIds);
        });
        done();

    });

    it('getTerminals should call correct endpoint and return HttpResponse<ITerminal[]>', done => {
        const airportId = 55;
        const mockTerminals = new HttpResponse({ body: [{ id: 1, name: 'T1' }] });
        http.get.mockReturnValue(of(mockTerminals));

        service.getTerminals(airportId).subscribe(resp => {
            expect(http.get).toHaveBeenCalledWith(
                `${baseUrl}/airport-terminal/${airportId}`,
                { observe: 'response' }
            );
            expect(resp).toBe(mockTerminals);
        });
        done();

    });

    it('getLocationStatusReasonByLocationStatus should use createRequestOption and return HttpResponse<string[]>', done => {
        const params = { status: 'A' };
        const mockResp = new HttpResponse({ body: ['R1', 'R2'] });
        http.get.mockReturnValue(of(mockResp));

        service.getLocationStatusReasonByLocationStatus(params).subscribe(resp => {
            expect(http.get).toHaveBeenCalledWith(
                `${baseUrl}/locations/status/reasons`,
                { params: createRequestOption(params), observe: 'response' }
            );
            expect(resp).toBe(mockResp);
        });
        done();

    });

    it('should call validations endpoint and return validations payload', () => {
        const id = 42;
        const payload = { name: 'Error', code: 'Warn' } as any;

        service.getLocationValidations(id).subscribe(res => {
            expect(res).toEqual(payload);
        });

        const req = httpMock.expectOne(`${baseUrl}/locations/${id}/validation-errors`);
        expect(req.request.method).toBe('GET');
        req.flush(payload);
    });

    it('returnLocation should clear cache, call PUT and return HttpResponse<ILocationDetails>', done => {
        const id = 99;
        const req = { foo: 'bar' };
        const mockResp = new HttpResponse({ body: { id, locationName: 'X' } });
        http.put.mockReturnValue(of(mockResp));

        service.clearLocationDetailsCache = jest.fn();

        service.returnLocation(id, req).subscribe(resp => {
            expect(service.clearLocationDetailsCache).toHaveBeenCalledWith(id);
            expect(http.put).toHaveBeenCalledWith(
                `${baseUrl}/location/return/${id}`,
                {},
                { params: createRequestOption(req), observe: 'response' }
            );
            expect(resp).toBe(mockResp);
        });
        done();

    });
});
