import { of, throwError } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpResponse, HttpHeaders } from '@angular/common/http';
import { LocationLayoutPreviewComponent } from './location-layout-preview.component';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';

const locationLayoutEditViewServiceMock = {
    getFiles: jest.fn(),
    downloadFile: jest.fn()
};

const mockResponse = new HttpResponse({ body: [] });
locationLayoutEditViewServiceMock.getFiles = jest.fn().mockReturnValue(of(mockResponse));
const exampleArrayBuffer = new Uint8Array([1, 2, 3]);
const mockBlob = new Blob([exampleArrayBuffer]);
mockBlob.arrayBuffer = jest.fn().mockResolvedValue(exampleArrayBuffer);
let mockHelperService: jest.Mocked<HelperService>;
(locationLayoutEditViewServiceMock.downloadFile).mockImplementation((fileId: number) => {
    return of(new HttpResponse({
        body: mockBlob,
        status: 200,
        statusText: 'OK',
        headers: new HttpHeaders(),
        url: `http://example.com/location-layout/download-file/${fileId}`
    }));
});
const alertServiceMock = {
    error: jest.fn(),
    get: jest.fn(() => [])
};
mockHelperService = {
    sort: jest.fn().mockReturnValue('sort-params'),
} as unknown as jest.Mocked<HelperService>;

const locationLayoutPermissionsServiceMock = {
    isManager: jest.fn(),
    isContributor: jest.fn(),
};

describe('LocationLayoutPreviewComponent', () => {
    let component: LocationLayoutPreviewComponent;
    let fixture: ComponentFixture<LocationLayoutPreviewComponent>;
    let locationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LocationLayoutPreviewComponent],
            providers: [
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationLayoutEditViewService, useValue: locationLayoutEditViewServiceMock },
                { provide: LocationLayoutPermissionsService, useValue: locationLayoutPermissionsServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutPreviewComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set layout and call getFiles when selectedLayout is set', () => {
        jest.spyOn((component as any), 'getFiles');
        const mockLayout: ILayoutVersion = { id: 1, name: 'Mock Layout' } as ILayoutVersion;
        component.selectedLayout = mockLayout;
        expect(component.layout).toEqual(mockLayout);
        expect((component as any).getFiles).toHaveBeenCalled();
    });

    it('should preselect the first file when layoutFiles is non-empty', () => {
        const layoutFiles = [{ id: 1, fileName: 'file1.pdf' }, { id: 2, fileName: 'file2.pdf' }];
        component.layoutFiles = layoutFiles;
        const selectLayoutForPreviewSpy = jest.spyOn(component, 'selectLayoutForPreview');
        (component as any).preselectFirstFile();
        expect(selectLayoutForPreviewSpy).toHaveBeenCalledWith(layoutFiles[0]);
    });

    it('should handle empty layoutFiles', () => {
        component.layoutFiles = [];
        (component as any).preselectFirstFile();
        expect(component.selectedFileSource).toBeUndefined();
        expect(component.loadingComplete).toBe(true);
    });

    it('should handle undefined layoutFiles', () => {
        component.layoutFiles = undefined;
        (component as any).preselectFirstFile();
        expect(component.selectedFileSource).toBeUndefined();
        expect(component.loadingComplete).toBe(true);
    });

    describe('getFiles', () => {
        it('should return the response', () => {
            expect(component.layoutFiles).toBeUndefined();
            component.layout = { id: 1 } as ILayoutVersion;
            (component as any).getFiles();

            setTimeout(() => {
                expect(component.layoutFiles).toEqual(undefined);
            }, 100);
        });
    });

    describe('selectLayoutForPreview', () => {
        it('should set selectedFileSource and fileName on successful response', (done) => {
            const file: ILayoutFile = { id: 1, name: 'file1.pdf' } as ILayoutFile;

            (locationLayoutEditViewServiceMock.downloadFile).mockReturnValue(
                of(new HttpResponse({
                    body: mockBlob,
                    status: 200,
                    statusText: 'OK',
                    headers: new HttpHeaders(),
                }))
            );

            component.selectLayoutForPreview(file);

            setTimeout(() => {
                expect(component.selectedFileSource).toEqual(exampleArrayBuffer);
                expect(component.fileName).toBe('file1.pdf');
                expect(component.loadingComplete).toBe(true);
                done();
            }, 0);
        });

        it('should handle error and show alert on failed response', () => {
            const errorResponse = new HttpErrorResponse({
                error: { message: 'Error' },
                status: 500,
                statusText: 'Internal Server Error',
            });

            (locationLayoutEditViewServiceMock.downloadFile).mockReturnValue(throwError(() => errorResponse));

            component.selectLayoutForPreview({ id: 1 } as ILayoutFile);

            setTimeout(() => {
                expect(alertServiceMock.error).toHaveBeenCalledWith('Error', null, null);
                expect(component.loadingComplete).toBe(true);
            }, 0);
        });
    });
});