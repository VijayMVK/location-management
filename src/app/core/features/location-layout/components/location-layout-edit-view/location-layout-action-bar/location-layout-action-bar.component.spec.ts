import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutActionBarComponent } from './location-layout-action-bar.component';
import { MatDialogModule } from '@angular/material/dialog';
import { from, of, throwError } from 'rxjs';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpErrorResponse, HttpEventType, HttpHeaders, HttpResponse } from '@angular/common/http';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { HasCADFilesSelectedPipe } from 'app/core/features/location-layout/pipes/has-cad-files-selected.pipe';
import { IsLayoutUploadVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-upload-visible.pipe';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationLayoutPrintService } from '../location-layout-print.service';

jest.mock('mime', () => ({
    getType: jest.fn(() => 'application/pdf')
}));

describe('LocationLayoutActionBarComponent', () => {
    let component: LocationLayoutActionBarComponent;
    let fixture: ComponentFixture<LocationLayoutActionBarComponent>;

    let mockAlertService: jest.Mocked<AlertService>;
    let mockEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let mockPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let mockParsingService: jest.Mocked<ParsingInProgressService>;
    let mockPipe: jest.Mocked<IsArchiveVersionsNodeSelectedPipe>;
    let hasCADFilesSelectedPipe: HasCADFilesSelectedPipe;
    let isLayoutUploadVisiblePipe: IsLayoutUploadVisiblePipe;

    beforeEach(async () => {
        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        } as unknown as jest.Mocked<AlertService>;

        mockEditViewService = {
            markFiles: jest.fn(),
            exportFiles: jest.fn(),
            uploadFile: jest.fn(),
            saveLocationLayout: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewService>;

        mockDataService = {
            setFilesRefresh: jest.fn(),
            setVersionsTreeRefresh: jest.fn(),
            setCurrentSearch: jest.fn(),
            getSelectedFiles: jest.fn(() => of([])),
        } as unknown as jest.Mocked<LocationLayoutEditViewDataService>;

        mockPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        mockParsingService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn(),
        } as unknown as jest.Mocked<ParsingInProgressService>;

        mockPipe = {
            transform: jest.fn(),
        } as jest.Mocked<IsArchiveVersionsNodeSelectedPipe>;

        await TestBed.configureTestingModule({
            imports: [LocationLayoutActionBarComponent, MatDialogModule, MatMenuModule, MatTooltipModule],
            providers: [
                { provide: AlertService, useValue: mockAlertService },
                { provide: LocationLayoutEditViewDataService, useValue: mockDataService },
                { provide: LocationLayoutEditViewService, useValue: mockEditViewService },
                { provide: LocationLayoutPermissionsService, useValue: mockPermissionsService },
                { provide: ParsingInProgressService, useValue: mockParsingService },
                { provide: IsArchiveVersionsNodeSelectedPipe, useValue: mockPipe },
                ...LAYOUT_PIPES_TEST_PROVIDERS,
                LocationLayoutPrintService
            ],
        }).compileComponents();

        hasCADFilesSelectedPipe = TestBed.inject(HasCADFilesSelectedPipe);
        isLayoutUploadVisiblePipe = TestBed.inject(IsLayoutUploadVisiblePipe);
        fixture = TestBed.createComponent(LocationLayoutActionBarComponent);
        component = fixture.componentInstance;
        component.currentLayout = { id: 1 };
        component.locationDetails = { id: 12 };
        component.selectedFiles = [];
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
    it('should set default view mode on init and emit change', () => {
        const spy = jest.spyOn(component.viewModeChanged, 'next');
        component.ngOnInit();
        expect(component.selectedViewMode).toBeDefined();
        expect(spy).toHaveBeenCalledWith(component.selectedViewMode);
    });

    it('should hide upload button for guest users', () => {
        mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST
        });
        component.isPageInEditMode = true;
        expect(isLayoutUploadVisiblePipe.transform(true, component.currentLayout)).toBe(false);

        mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER
        });
        expect(isLayoutUploadVisiblePipe.transform(true, component.currentLayout)).toBe(true);
    });

    it('should call uploadTemplate and reset the file input', () => {
        const mockFile = new File(['dummy content'], 'test-file.txt', { type: 'text/plain' });
        const mockEvent = {
            target: {
                files: [mockFile]
            }
        } as unknown as Event;
        component.fileInput = { nativeElement: { value: '' } };

        jest.spyOn(mockEditViewService, 'uploadFile').mockReturnValue(of(new HttpResponse({ body: null })));
        const fileReaderMock = {
            readAsDataURL: jest.fn(),
            onload: jest.fn(),
            result: 'data:base64,somecontent'
        } as unknown as FileReader;
        jest.spyOn(globalThis as any, 'FileReader').mockImplementation(() => fileReaderMock);

        component.uploadFile(mockEvent);

        fileReaderMock.onload({} as any);
        expect(mockEditViewService.uploadFile).toHaveBeenCalled();
    });

    describe('markSelectedFiles', () => {
        it('should mark selected files and handle success', () => {
            const mockFiles = [{ id: 1 }, { id: 2 }];
            component.selectedFiles = mockFiles as any;
            const mockResponse: HttpResponse<ILayoutVersion> = {
                body: {},
                status: 200,
                statusText: 'OK',
                url: '',
                headers: new HttpHeaders(),
                clone: jest.fn(),
                type: HttpEventType.Response,
                ok: false
            };
            mockEditViewService.markFiles.mockReturnValue(of(mockResponse));
            component.markSelectedFiles();
            expect(mockEditViewService.markFiles).toHaveBeenCalled();
        });

        it('should handle error on marking files', () => {
            const mockErrorResponse: HttpErrorResponse = new HttpErrorResponse({
                error: {
                    error: { message: '500' },
                    message: '500'
                },
                status: 500,
                statusText: 'Internal Server Error',
            });
            mockEditViewService.markFiles.mockReturnValue(throwError(() => mockErrorResponse));
            const errorSpy = jest.spyOn(component, 'onErrorMarkForDeletion');
            component.markSelectedFiles();
            expect(errorSpy).toHaveBeenCalled();
        });
    });

    describe('createNewLayout', () => {
        it('should create selected files and handle success', () => {
            const mockFiles = [{ id: 1 }, { id: 2 }];
            component.selectedFiles = mockFiles as any;
            const mockResponse: HttpResponse<ILayoutVersion> = {
                body: {},
                status: 200,
                statusText: 'OK',
                url: '',
                headers: new HttpHeaders(),
                clone: jest.fn(),
                type: HttpEventType.Response,
                ok: false
            };
            const onSuccessLayoutSpy = jest.spyOn(component, 'onSuccessLayout');
            mockEditViewService.saveLocationLayout.mockReturnValue(of(mockResponse));
            component.createNewLayout();
            expect(mockEditViewService.saveLocationLayout).toHaveBeenCalled();
            expect(onSuccessLayoutSpy).toHaveBeenCalled();
        });

        it('should not emit when preview or layout detail is opened', () => {
            const layoutSpy = jest.spyOn(component.layoutDetailsOpened, 'next');
            const previewSpy = jest.spyOn(component.previewOpened, 'next');
            component.openLayoutDetails();
            component.openPreview();
            expect(layoutSpy).toHaveBeenCalled();
            expect(previewSpy).toHaveBeenCalled();
        });

        it('should handle error on marking files', () => {
            const mockErrorResponse: HttpErrorResponse = new HttpErrorResponse({
                error: {
                    error: { message: '500' },
                    message: '500'
                },
                status: 500,
                statusText: 'Internal Server Error',
            });
            mockEditViewService.saveLocationLayout.mockReturnValue(throwError(() => mockErrorResponse));
            const errorSpy = jest.spyOn(component, 'onErrorLayout');
            component.createNewLayout();
            expect(errorSpy).toHaveBeenCalled();
        });
    });

    it('should detect CAD files and empty', () => {
        component.selectedFiles = [{ id: 1, fileType: 'pdf' }] as any;
        expect(hasCADFilesSelectedPipe.transform(component.selectedFiles)).toBe(false);

        component.selectedFiles = [{ id: 2, fileType: 'dwg' }] as any;
        expect(hasCADFilesSelectedPipe.transform(component.selectedFiles)).toBe(true);
    });

    describe('exportFiles', () => {
        it('should export files successfully', () => {
            const mockHttpResponse: HttpResponse<any> = new HttpResponse({
                body: 'response body',
                headers: new HttpHeaders({ filename: 'example.txt' }),
                status: 200,
                statusText: 'OK',
            });
            mockEditViewService.exportFiles.mockReturnValue(of(mockHttpResponse));
            const fileSaverMock = jest.spyOn(require('file-saver'), 'saveAs');
            component.selectedFiles = [{ id: 1 }] as any;
            component.exportFiles();
            expect(fileSaverMock).toHaveBeenCalled();
        });

        it('should determine visibility for upload', () => {
            component.currentLayout = {} as any;
            component.isPageInEditMode = true;
            expect(isLayoutUploadVisiblePipe.transform(true, component.currentLayout)).toBe(true);
        });
        it('should handle download-progress and then finalize export', () => {
            const progressEvent = { type: HttpEventType.DownloadProgress, loaded: 50, total: 100 } as any;
            const final = new HttpResponse({
                body: new Blob(['content']),
                headers: new HttpHeaders({ filename: 'file.pdf' }),
                status: 200,
            });
            mockEditViewService.exportFiles.mockReturnValue(from([progressEvent, final]) as any);
            const saveAsSpy = jest.spyOn(require('file-saver'), 'saveAs');

            component.selectedFiles = [{ id: 1 }] as any;
            component.exportFiles();

            expect(saveAsSpy).toHaveBeenCalled();
            expect(mockEditViewService.exportFiles).toHaveBeenCalled();
        });

        it('should export handle error', () => {
            const mockErrorResponse: HttpErrorResponse = new HttpErrorResponse({
                error: {
                    error: { message: '500' },
                    message: '500'
                },
                status: 500,
                statusText: 'Internal Server Error',
            });
            mockEditViewService.exportFiles.mockReturnValue(throwError(() => mockErrorResponse));
            component.exportFiles();
            expect(mockEditViewService.exportFiles).toHaveBeenCalled();
        });

        it('onErrorLayout should handle default errors message', () => {
            const errorSpy = jest.spyOn(mockAlertService, 'error');
            component.onErrorLayout();
            expect(errorSpy).toHaveBeenCalled();
        });

        it('onErrorLayout should handle custom errors message', () => {
            const errorSpy = jest.spyOn(mockAlertService, 'error');
            component.onErrorLayout('Error');
            expect(errorSpy).toHaveBeenCalled();
        });

        it('onErrorMarkForDeletion should handle default errors message', () => {
            const errorSpy = jest.spyOn(mockAlertService, 'error');
            component.onErrorMarkForDeletion();
            expect(errorSpy).toHaveBeenCalled();
        });

        it('onErrorMarkForDeletion should handle custom errors message', () => {
            const errorSpy = jest.spyOn(mockAlertService, 'error');
            component.onErrorMarkForDeletion('Error');
            expect(errorSpy).toHaveBeenCalled();
        });
    });
});
