import { LocationLayoutOverviewService } from './location-layout-overview.service';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { UpdateStatusParams } from '../../constants/UpdateStatusParams';

jest.mock('app/shared/utils/request-util', () => ({
    createRequestOption: jest.fn().mockImplementation((req) => req),
}));

describe('LocationLayoutOverviewService (Jest)', () => {
    let service: LocationLayoutOverviewService;
    let httpMock: jest.Mocked<HttpClient>;

    const mockApiUrl = 'https://mock-api/';
    const environment = { serverApiUrl: mockApiUrl };
    global['environment'] = environment;

    beforeEach(() => {
        httpMock = {
            post: jest.fn(),
            get: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationLayoutOverviewService,
                {provide: HttpClient, useValue: httpMock}
            ]
        }).compileComponents();

        service = TestBed.inject(LocationLayoutOverviewService);
        service.resourceUrl = mockApiUrl + 'api';
    });

    it('should call filterLocations with correct params', () => {
        const req = { specificFilters: { name: 'Store' }, page: 1 };
        const response = { body: [], status: 200 } as any;

        httpMock.post.mockReturnValue(of(response));

        service.filterLocations({ ...req }).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.post).toHaveBeenCalledWith(
            `${mockApiUrl}api/sm/location-layout/filter`,
            { name: 'Store' },
            expect.objectContaining({
                params: expect.objectContaining({ page: 1 }),
                observe: 'response'
            })
        );
    });

    it('should call export with correct params', () => {
        const params = { specificFilters: { type: 'csv' }, user: 'admin' };
        const response = { body: new Blob(), status: 200 } as any;

        httpMock.post.mockReturnValue(of(response));

        service.export({ ...params }).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.post).toHaveBeenCalledWith(
            `${mockApiUrl}api/sm/location-layout/export`,
            { type: 'csv' },
            expect.objectContaining({
                params: expect.objectContaining({ user: 'admin' }),
                observe: 'response',
                responseType: 'blob'
            })
        );
    });

    it('should call downloadPackage with correct params', () => {
        const params = { id: 123 };
        const response = { body: new Blob(), status: 200 } as any;

        httpMock.post.mockReturnValue(of(response));

        service.downloadPackage(params).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.post).toHaveBeenCalledWith(
            `${mockApiUrl}api/sm/location-layout/download-package`,
            {},
            expect.objectContaining({
                params: expect.objectContaining({ id: 123 }),
                observe: 'response',
                responseType: 'blob'
            })
        );
    });

    it('should call exportDetailedView with correct params', () => {
        const params = { date: '2025-07-10' };
        const locationIds = [1, 2];
        const response = { body: new Blob(), status: 200 } as any;

        httpMock.post.mockReturnValue(of(response));

        service.exportDetailedView(params, locationIds).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.post).toHaveBeenCalledWith(
            `${mockApiUrl}api/locations/export-detailed`,
            locationIds,
            expect.objectContaining({
                params: expect.objectContaining({ date: '2025-07-10' }),
                observe: 'response',
                responseType: 'blob'
            })
        );
    });

    it('should call shareLayouts with correct body', () => {
        const body = { layoutIds: [1, 2], users: ['john'] };
        const response = { body: [1, 2], status: 200 } as any;

        httpMock.post.mockReturnValue(of(response));

        service.shareLayouts(body).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.post).toHaveBeenCalledWith(
            `${mockApiUrl}api/sm/location-layout/share`,
            body,
            expect.objectContaining({
                observe: 'response'
            })
        );
    });

    it('should call updateStatus with correct query params', () => {
        const req: UpdateStatusParams = { newStatus: 'APPROVED', layoutIds: [42] };
        const response = { body: { updated: true }, status: 200 } as any;

        httpMock.get.mockReturnValue(of(response));

        service.updateStatus(req).subscribe(res => {
            expect(res).toBe(response);
        });

        expect(httpMock.get).toHaveBeenCalledWith(
            `${mockApiUrl}api/sm/location-layout/update-status`,
            expect.objectContaining({
                params: expect.objectContaining({ newStatus: 'APPROVED', layoutIds: [42] }),
                observe: 'response'
            })
        );
    });
});