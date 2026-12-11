import { LocationLayoutEditViewService } from './location-layout-edit-view.service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { ILayoutHistory } from 'app/core/features/location-layout/models/layout-history.model';
import { TestBed } from '@angular/core/testing';

jest.mock('app/shared/utils/request-util', () => ({
    createRequestOption: jest.fn(() => ({ some: 'params' }))
}));

describe('LocationLayoutEditViewService', () => {
    let service: LocationLayoutEditViewService;
    let httpMock: jest.Mocked<HttpClient>;
    const resourceUrl = `${environment.serverApiUrl}api/sm`;

    beforeEach(() => {
        httpMock = {
            get: jest.fn(),
            post: jest.fn(),
            put: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationLayoutEditViewService,
                {provide: HttpClient, useValue: httpMock}
            ]
        }).compileComponents();

        service = TestBed.inject(LocationLayoutEditViewService);
    });

    it('should call getLocationLayouts with correct params', () => {
        const req = { filter: 'x' };
        const response = of(new HttpResponse({ body: [] }));
        httpMock.get.mockReturnValue(response);

        const result$ = service.getLocationLayouts(req);
        expect(httpMock.get).toHaveBeenCalledWith(`${resourceUrl}/location-layout`, {
            params: { some: 'params' },
            observe: 'response'
        });
        expect(result$).toBe(response);
    });

    it('should call updateLocationLayout', () => {
        const layout: ILayoutVersion = { id: 1 } as any;
        const response = of(new HttpResponse({ body: layout }));
        httpMock.put.mockReturnValue(response);

        const result$ = service.updateLocationLayout(layout);
        expect(httpMock.put).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/update-layout/1`,
            layout,
            { observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call saveLocationLayout', () => {
        const layout: ILayoutVersion = { id: 2 } as any;
        const response = of(new HttpResponse({ body: layout }));
        httpMock.post.mockReturnValue(response);

        const req = { version: 1 };
        const result$ = service.saveLocationLayout(layout, req);
        expect(httpMock.post).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/save-layout`,
            layout,
            { params: { some: 'params' }, observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call updateFile', () => {
        const file: ILayoutFile = { id: 1 } as any;
        const response = of(new HttpResponse({ body: file }));
        httpMock.put.mockReturnValue(response);

        const result$ = service.updateFile(file);
        expect(httpMock.put).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/files/1`,
            file,
            { observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call markFiles', () => {
        const body = { ids: [1, 2] };
        const response = of(new HttpResponse({ body: {} }));
        httpMock.post.mockReturnValue(response);

        const result$ = service.markFiles(body);
        expect(httpMock.post).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/mark/files`,
            body,
            { observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call getFiles', () => {
        const response = of(new HttpResponse({ body: [] }));
        httpMock.get.mockReturnValue(response);

        const result$ = service.getFiles(1, { filter: true });
        expect(httpMock.get).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/1/files`,
            { params: { some: 'params' }, observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call uploadFile', () => {
        const response = of(new HttpResponse({ body: null }));
        httpMock.post.mockReturnValue(response);

        const result$ = service.uploadFile(1, { file: 'data' });
        expect(httpMock.post).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/1/files`,
            { file: 'data' },
            { observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call downloadFile', () => {
        const response = of(new Blob());
        httpMock.get.mockReturnValue(response as any);

        const result$ = service.downloadFile(123);
        expect(httpMock.get).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/download-file/123`,
            { observe: 'response', responseType: 'blob' }
        );
        expect(result$).toBe(response);
    });

    it('should call getHistory', () => {
        const response = of(new HttpResponse<ILayoutHistory[]>({ body: [] }));
        httpMock.get.mockReturnValue(response);

        const result$ = service.getHistory(88);
        expect(httpMock.get).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/88/history`,
            { observe: 'response' }
        );
        expect(result$).toBe(response);
    });

    it('should call exportFiles', () => {
        const response = of(new HttpResponse({ body: new Blob() }));
        httpMock.post.mockReturnValue(response);

        const result$ = service.exportFiles({ layout: 3 });
        expect(httpMock.post).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/export-archive`,
            {},
            { params: { some: 'params' }, observe: 'response', responseType: 'blob' }
        );
        expect(result$).toBe(response);
    });

    it('should call getArchivedLayouts', () => {
        const response = of(new HttpResponse({ body: [] }));
        httpMock.get.mockReturnValue(response);

        const result$ = service.getArchivedLayouts({ archived: true });
        expect(httpMock.get).toHaveBeenCalledWith(
            `${resourceUrl}/location-layout/archived-layouts`,
            { params: { some: 'params' }, observe: 'response' }
        );
        expect(result$).toBe(response);
    });
});