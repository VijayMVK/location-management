import { LocationManagementOverviewService } from './location-management-overview.service';
import { of } from 'rxjs';
import { HttpResponse, HttpClient } from '@angular/common/http';
import { createRequestOption } from 'app/shared/utils/request-util';
import { TestBed } from '@angular/core/testing';

jest.mock('app/shared/utils/request-util', () => ({
    createRequestOption: jest.fn((req) => req || {}),
}));

describe('LocationManagementOverviewService', () => {
    let service: LocationManagementOverviewService;
    let httpMock: any;

    beforeEach(() => {
        httpMock = {
            get: jest.fn(),
            post: jest.fn(),
        };

        TestBed.configureTestingModule({
            providers: [
                LocationManagementOverviewService,
                {provide: HttpClient, useValue: httpMock}
            ]
        }).compileComponents();

        service = TestBed.inject(LocationManagementOverviewService) as any;
    });

    it('filterLocations should call HttpClient.get with correct url/options', done => {
        const fakeResp = new HttpResponse({ body: [{ id: 1 }] });
        httpMock.get.mockReturnValue(of(fakeResp));

        const params = { foo: 'bar' };
        service.filterLocations(params).subscribe(res => {
            expect(httpMock.get).toHaveBeenCalledWith(
                `${service.resourceUrl}/locations/filtered`,
                expect.objectContaining({ params: params, observe: 'response' })
            );
            expect(res).toBe(fakeResp);
            done();
        });
    });

    it('getKpiInfo should call HttpClient.get with correct endpoint', done => {
        const fakeResp = new HttpResponse({ body: { totalLocations: 5 } });
        httpMock.get.mockReturnValue(of(fakeResp));

        service.getKpiInfo().subscribe(res => {
            expect(httpMock.get).toHaveBeenCalledWith(
                `${service.resourceUrl}/locationsAggregations`,
                { observe: 'response' }
            );
            expect(res).toBe(fakeResp);
            done();
        });
    });

    it('exportStandardView should call HttpClient.post with blob responseType', done => {
        const mockParams = { a: 1 };
        const fakeResp = new HttpResponse({ body: new Blob() });

        httpMock.post.mockReturnValue(of(fakeResp));

        service.exportStandardView(mockParams).subscribe(resp => {
            expect(createRequestOption).toHaveBeenCalledWith(mockParams);
            expect(httpMock.post).toHaveBeenCalledWith(
                `${service.resourceUrl}/locations/export-standard`,
                null,
                expect.objectContaining({ params: mockParams, observe: 'response', responseType: 'blob' })
            );
            expect(resp).toBe(fakeResp);
            done();
        });
    });

    it('exportDetailedView should call HttpClient.post with correct endpoint', done => {
        const mockParams = { x: 2 };
        const fakeResp = new HttpResponse({ body: new Blob() });

        httpMock.post.mockReturnValue(of(fakeResp));

        service.exportDetailedView(mockParams).subscribe(resp => {
            expect(createRequestOption).toHaveBeenCalledWith(mockParams);
            expect(httpMock.post).toHaveBeenCalledWith(
                `${service.resourceUrl}/locations/export-detailed`,
                null,
                expect.objectContaining({ params: mockParams, observe: 'response', responseType: 'blob' })
            );
            expect(resp).toBe(fakeResp);
            done();
        });
    });
});
