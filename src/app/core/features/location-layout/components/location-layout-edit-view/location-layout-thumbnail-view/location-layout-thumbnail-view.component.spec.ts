import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { LocationLayoutThumbnailViewComponent } from './location-layout-thumbnail-view.component';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { IsLayoutFilePdfPipe } from 'app/core/features/location-layout/pipes/is-layout-file-pdf.pipe';
import { IsLayoutGuestAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-guest-at-most.pipe';
import { IsLayoutMenuOptionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-menu-option-visible.pipe';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationLayoutThumbnailViewComponent', () => {
    let component: LocationLayoutThumbnailViewComponent;
    let fixture: ComponentFixture<LocationLayoutThumbnailViewComponent>;
    let mockLocationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockLocationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let mockAlertService: jest.Mocked<AlertService>;
    let mockLocationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let mockParsingInProgressService: jest.Mocked<ParsingInProgressService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockLocationLayoutPrintService: jest.Mocked<LocationLayoutPrintService>;
    let searchSubject: Subject<string>;
    let filesRefreshSubject: Subject<void>;

    beforeEach(async () => {
        searchSubject = new Subject<string>();
        filesRefreshSubject = new Subject<void>();

        mockLocationLayoutEditViewService = {
            getFiles: jest.fn(),
            markFiles: jest.fn(),
            downloadFile: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewService>;

        mockLocationLayoutEditViewDataService = {
            getCurrentSearch: jest.fn().mockReturnValue(searchSubject.asObservable()),
            getFilesRefresh: jest.fn().mockReturnValue(filesRefreshSubject.asObservable()),
            setFileDetails: jest.fn(),
            setVersionsTreeRefresh: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewDataService>;

        mockAlertService = {
            error: jest.fn(),
            success: jest.fn(),
            get: jest.fn(() => [])
        } as unknown as jest.Mocked<AlertService>;

        mockLocationLayoutPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER })
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        mockParsingInProgressService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn()
        } as unknown as jest.Mocked<ParsingInProgressService>;

        mockHelperService = {
            detectChanges: jest.fn(),
            sort: jest.fn().mockReturnValue(['createdDate', -1])
        } as unknown as jest.Mocked<HelperService>;

        mockLocationLayoutPrintService = {
            printFiles: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPrintService>;

        await TestBed.configureTestingModule({
            imports: [LocationLayoutThumbnailViewComponent],
            providers: [
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationLayoutPrintService, useValue: mockLocationLayoutPrintService },
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutThumbnailViewComponent);
        component = fixture.componentInstance;
        component.layout = { id: 1 };
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize selectedIds as empty array', () => {
        expect(component.selectedIds).toEqual([]);
    });

    it('should update selectedIds and selectedFiles when files are selected on onSelect', () => {
        const files: ILayoutFile[] = [
            { id: 1, isSelected: true },
            { id: 2, isSelected: false },
            { id: 3, isSelected: true }        ];
        component.thumbnails = files;
        component.selectedIds = [];
        component.selectedFiles = [];
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.selectedIds).toEqual([1, 3]);
        expect(component.selectedFiles).toEqual([files[0], files[2]]);
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    it('should remove files from selectedIds and selectedFiles when unchecked on onSelect', () => {
        const files: ILayoutFile[] = [
            { id: 1, isSelected: false },
            { id: 2, isSelected: false }        ];
        component.thumbnails = files;
        component.selectedIds = [1, 2];
        component.selectedFiles = [{ id: 1 }, { id: 2 }];
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.selectedIds).toEqual([]);
        expect(component.selectedFiles).toEqual([]);
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    it('should preserve files not in current thumbnails when onSelect is called', () => {
        const files: ILayoutFile[] = [
            { id: 1, isSelected: true },
            { id: 2, isSelected: false }        ];
        component.thumbnails = files;
        component.selectedIds = [1, 3];
        component.selectedFiles = [{ id: 1 }, { id: 3 }];
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.selectedIds).toEqual([1, 3]);
        expect(component.selectedFiles).toEqual([files[0], { id: 3 }]);
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    it('should add new file to selection when checked in onSelect', () => {
        const files: ILayoutFile[] = [
            { id: 1, isSelected: true },
            { id: 2, isSelected: true }        ];
        component.thumbnails = files;
        component.selectedIds = [1];
        component.selectedFiles = [{ id: 1 }];
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.selectedIds).toEqual([1, 2]);
        expect(component.selectedFiles).toEqual([files[0], files[1]]);
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    it('should emit selected files when thumbnails is null', () => {
        component.thumbnails = null;
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    describe('handleThumbnailSelected', () => {
        it('should add thumbnail to selectedIds and selectedFiles when not already present', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: true };
            component.selectedIds = [];
            component.selectedFiles = [];
            (component as any).handleThumbnailSelected(thumbnail);
            expect(component.selectedIds).toEqual([1]);
            expect(component.selectedFiles).toEqual([thumbnail]);
        });

        it('should update existing file in selectedFiles when already in selectedIds', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: true, name: 'updated' };
            const existingFile: ILayoutFile = { id: 1, name: 'old' };
            component.selectedIds = [1];
            component.selectedFiles = [existingFile];
            (component as any).handleThumbnailSelected(thumbnail);
            expect(component.selectedIds).toEqual([1]);
            expect(component.selectedFiles).toEqual([thumbnail]);
            expect(component.selectedFiles[0].name).toBe('updated');
        });
    });

    describe('handleThumbnailDeselected', () => {
        it('should remove thumbnail from selectedIds and selectedFiles', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: false };
            component.selectedIds = [1, 2];
            component.selectedFiles = [
                { id: 1 },
                { id: 2 }            ];
            (component as any).handleThumbnailDeselected(thumbnail);
            expect(component.selectedIds).toEqual([2]);
            expect(component.selectedFiles).toEqual([{ id: 2 }]);
        });

        it('should not modify selectedIds if thumbnail id is not present', () => {
            const thumbnail: ILayoutFile = { id: 3, isSelected: false };
            component.selectedIds = [1, 2];
            component.selectedFiles = [{ id: 1 }, { id: 2 }];
            (component as any).handleThumbnailDeselected(thumbnail);
            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.selectedFiles).toEqual([{ id: 1 }, { id: 2 }]);
        });
    });

    it('should handle onSelect when thumbnails is null', () => {
        component.thumbnails = null;
        jest.spyOn(component, 'emitSelectedFiles');
        component.onSelect();
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    describe('handleThumbnailSelected', () => {
        it('should add thumbnail to selectedIds and selectedFiles when not already present', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: true };
            component.selectedIds = [];
            component.selectedFiles = [];
            (component as any).handleThumbnailSelected(thumbnail);
            expect(component.selectedIds).toEqual([1]);
            expect(component.selectedFiles).toEqual([thumbnail]);
        });

        it('should update existing file in selectedFiles when already in selectedIds', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: true, name: 'updated' };
            const existingFile: ILayoutFile = { id: 1, name: 'old' };
            component.selectedIds = [1];
            component.selectedFiles = [existingFile];
            (component as any).handleThumbnailSelected(thumbnail);
            expect(component.selectedIds).toEqual([1]);
            expect(component.selectedFiles).toEqual([thumbnail]);
            expect(component.selectedFiles[0].name).toBe('updated');
        });
    });

    describe('handleThumbnailDeselected', () => {
        it('should remove thumbnail from selectedIds and selectedFiles', () => {
            const thumbnail: ILayoutFile = { id: 1, isSelected: false };
            component.selectedIds = [1, 2];
            component.selectedFiles = [
                { id: 1 },
                { id: 2 }            ];
            (component as any).handleThumbnailDeselected(thumbnail);
            expect(component.selectedIds).toEqual([2]);
            expect(component.selectedFiles).toEqual([{ id: 2 }]);
        });

        it('should not modify selectedIds if thumbnail id is not present', () => {
            const thumbnail: ILayoutFile = { id: 3, isSelected: false };
            component.selectedIds = [1, 2];
            component.selectedFiles = [{ id: 1 }, { id: 2 }];
            (component as any).handleThumbnailDeselected(thumbnail);
            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.selectedFiles).toEqual([{ id: 1 }, { id: 2 }]);
        });
    });

    it('should update thumbnails and sync selections on getLocationLayouts', () => {
        const files: ILayoutFile[] = [{ id: 1 }];
        component.layout = { id: 1 };
        mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: files })));
        jest.spyOn(component as any, 'syncSelectedFilesWithCurrentThumbnails');
        (component as any).getLocationLayouts();
        expect(component.thumbnails).toEqual(files);
        expect((component as any).syncSelectedFilesWithCurrentThumbnails).toHaveBeenCalled();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    it('should handle errors in getLocationLayouts', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Error occurred' }, status: 500 });
        mockLocationLayoutEditViewService.getFiles.mockReturnValue(throwError(() => errorResponse));
        (component as any).getLocationLayouts();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error occurred', null, null);
    });

    it('should return request params from getRequestParams with search query', () => {
        const search = 'query';
        const sort = ['createdDate,desc'];
        mockHelperService.sort.mockReturnValue(sort);
        component.currentSearch = search;
        expect(component.getRequestParams()).toEqual({ query: search, sort });
    });

    it('should return request params from getRequestParams without search query', () => {
        const sort = ['createdDate,desc'];
        mockHelperService.sort.mockReturnValue(sort);
        component.currentSearch = null;
        expect(component.getRequestParams()).toEqual({ sort });
    });

    it('should emit selectedFiles on emitSelectedFiles', () => {
        jest.spyOn(component.fileSelected, 'next');
        component.emitSelectedFiles();
        expect(component.fileSelected.next).toHaveBeenCalledWith(component.selectedFiles);
    });

    it('should set file details on openFileDetail', () => {
        const file: ILayoutFile = { id: 1 };
        jest.spyOn(component.locationLayoutEditViewDataService, 'setFileDetails');
        component.openFileDetail(file, true);
        expect(component.locationLayoutEditViewDataService.setFileDetails).toHaveBeenCalledWith(file);
    });

    it('should determine if menu option is visible', () => {
        mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER
        });
        component.isPageInEditMode = true;
        component.layout = { id: 1 };
        expect(TestBed.inject(IsLayoutMenuOptionVisiblePipe).transform(true, component.layout)).toBe(true);
    });

    it('should handle file download', () => {
        const file: ILayoutFile = { id: 1, fileType: 'pdf' };
        const blob = new Blob(['data'], { type: 'application/pdf' });
        const mockResponse = {
            body: blob,
            headers: new Map().set('filename', 'test.pdf')
        };
        mockLocationLayoutEditViewService.downloadFile.mockReturnValue(of(mockResponse));
        component.downloadFile(file);
        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalledWith(LAYOUT_CAROUSEL_ITEMS);
    });

    it('should handle errors in file download', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Download error' }, status: 500 });
        mockLocationLayoutEditViewService.downloadFile.mockReturnValue(throwError(() => errorResponse));
        component.downloadFile({ id: 1 });
        expect(mockParsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
        expect(mockAlertService.error).toHaveBeenCalledWith('Download error', null, null);
    });

    it('should mark file for deletion or restore', () => {
        const file: ILayoutFile = { id: 1, pendingDeletion: false };
        const params = { locationLayoutPackageId: 1, fileIds: [1] };
        mockLocationLayoutEditViewService.markFiles.mockReturnValue(of(null));
        component.markFile(file);
        expect(mockLocationLayoutEditViewService.markFiles).toHaveBeenCalledWith(params);
    });

    it('should handle errors in markFile', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Mark error' }, status: 500 });
        mockLocationLayoutEditViewService.markFiles.mockReturnValue(throwError(() => errorResponse));
        component.markFile({ id: 1 });
        expect(mockAlertService.error).toHaveBeenCalledWith('Mark error', null, null);
    });

    it('should print file', () => {
        const file: ILayoutFile = { id: 1 };
        component.printFile(file);
        expect(mockLocationLayoutPrintService.printFiles).toHaveBeenCalledWith([file]);
    });

    it('should determine if file is a PDF', () => {
        const file: ILayoutFile = { fileType: 'pdf' };
        expect(TestBed.inject(IsLayoutFilePdfPipe).transform(file)).toBe(true);
    });

    it('should determine if user is guest at most', () => {
        mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST
        });
        expect(TestBed.inject(IsLayoutGuestAtMostPipe).transform()).toBe(true);
    });

    it('should display success message on onSuccess', () => {
        component.onSuccess('test');
        expect(mockAlertService.success).toHaveBeenCalledWith('The file has been successfully test!', null, null);
    });

    it('should display error message on onError', () => {
        component.onError('test error');
        expect(mockAlertService.error).toHaveBeenCalledWith('test error', null, null);
    });

    it('should call getLocationLayouts when selectedLayout is set', () => {
        const mockResponse = { body: [] };
        jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.selectedLayout = { id: 1 };
        component.ngOnInit();
        expect(mockLocationLayoutEditViewService.getFiles).toHaveBeenCalledWith(1, component.getRequestParams());
    });

    it('should handle successful getLocationLayouts response', () => {
        const mockResponse = { body: [{ id: 1, name: 'test' }] };
        jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.selectedLayout = { id: 1 };
        (component as any).getLocationLayouts();
        expect(component.thumbnails).toEqual(mockResponse.body);
        expect(component.selectedFiles).toEqual([]);
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    describe('syncSelectedFilesWithCurrentThumbnails', () => {
        it('should preserve selections for files that are still in results', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 2, isSelected: false },
                { id: 3, isSelected: false }            ];
            component.thumbnails = files;
            component.selectedIds = [1, 3];
            component.selectedFiles = [{ id: 1 }, { id: 3 }];
            jest.spyOn(component, 'emitSelectedFiles');
            
            (component as any).syncSelectedFilesWithCurrentThumbnails();
            
            expect(files[0].isSelected).toBe(true);
            expect(files[1].isSelected).toBe(false);
            expect(files[2].isSelected).toBe(true);
            expect(component.selectedFiles).toEqual([files[0], files[2]]);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });

        it('should clear selections when selectedIds is empty', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true }            ];
            component.thumbnails = files;
            component.selectedIds = [];
            component.selectedFiles = [{ id: 1 }];
            jest.spyOn(component, 'emitSelectedFiles');
            
            (component as any).syncSelectedFilesWithCurrentThumbnails();
            
            expect(files[0].isSelected).toBe(false);
            expect(files[1].isSelected).toBe(false);
            expect(component.selectedFiles).toEqual([]);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });

        it('should handle null thumbnails gracefully when selectedIds is empty', () => {
            component.thumbnails = null;
            component.selectedIds = [];
            component.selectedFiles = [];
            jest.spyOn(component, 'emitSelectedFiles');
            
            (component as any).syncSelectedFilesWithCurrentThumbnails();
            
            expect(component.selectedFiles).toEqual([]);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });

        it('should handle null thumbnails gracefully when selectedIds has values', () => {
            component.thumbnails = null;
            component.selectedIds = [1, 2];
            component.selectedFiles = [{ id: 1 }];
            jest.spyOn(component, 'emitSelectedFiles');
            
            (component as any).syncSelectedFilesWithCurrentThumbnails();
            
            expect(component.selectedFiles).toEqual([]);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });

        it('should preserve files not in current results in selectedFiles', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 2, isSelected: false }            ];
            component.thumbnails = files;
            component.selectedIds = [1, 3, 4];
            const file3 = { id: 3 };
            const file4 = { id: 4 };
            component.selectedFiles = [
                { id: 1 },
                file3,
                file4
            ];
            jest.spyOn(component, 'emitSelectedFiles');
            
            (component as any).syncSelectedFilesWithCurrentThumbnails();
            
            expect(files[0].isSelected).toBe(true);
            expect(files[1].isSelected).toBe(false);
            expect(component.selectedFiles).toHaveLength(3);
            expect(component.selectedFiles.find(f => f.id === 1)).toEqual(files[0]);
            expect(component.selectedFiles.find(f => f.id === 3)).toEqual(file3);
            expect(component.selectedFiles.find(f => f.id === 4)).toEqual(file4);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });
    });

    describe('updateThumbnailSelectionState', () => {
        it('should update isSelected property based on selectedIds', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 2, isSelected: false },
                { id: 3, isSelected: false }            ];
            component.thumbnails = files;
            component.selectedIds = [1, 3];
            (component as any).updateThumbnailSelectionState();
            expect(files[0].isSelected).toBe(true);
            expect(files[1].isSelected).toBe(false);
            expect(files[2].isSelected).toBe(true);
        });

        it('should handle null thumbnails gracefully', () => {
            component.thumbnails = null;
            component.selectedIds = [1];
            expect(() => (component as any).updateThumbnailSelectionState()).not.toThrow();
        });
    });

    describe('syncSelectedFilesFromThumbnails', () => {
        it('should add files to selectedFiles when not present', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: true }            ];
            component.thumbnails = files;
            component.selectedIds = [1];
            component.selectedFiles = [];
            (component as any).syncSelectedFilesFromThumbnails();
            expect(component.selectedFiles).toEqual([files[0]]);
        });

        it('should update existing files in selectedFiles', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: true, name: 'updated' }            ];
            component.thumbnails = files;
            component.selectedIds = [1];
            component.selectedFiles = [{ id: 1, name: 'old' }];
            (component as any).syncSelectedFilesFromThumbnails();
            expect(component.selectedFiles[0].name).toBe('updated');
        });

        it('should handle null thumbnails gracefully', () => {
            component.thumbnails = null;
            component.selectedIds = [1];
            expect(() => (component as any).syncSelectedFilesFromThumbnails()).not.toThrow();
        });
    });

    describe('addOrUpdateSelectedFile', () => {
        it('should add file when not in selectedFiles', () => {
            const thumbnail: ILayoutFile = { id: 1 };
            component.selectedFiles = [];
            (component as any).addOrUpdateSelectedFile(thumbnail);
            expect(component.selectedFiles).toEqual([thumbnail]);
        });

        it('should update file when already in selectedFiles', () => {
            const thumbnail: ILayoutFile = { id: 1, name: 'updated' };
            component.selectedFiles = [{ id: 1, name: 'old' }];
            (component as any).addOrUpdateSelectedFile(thumbnail);
            expect(component.selectedFiles).toHaveLength(1);
            expect(component.selectedFiles[0].name).toBe('updated');
        });
    });

    describe('clearThumbnailSelections', () => {
        it('should clear isSelected for all thumbnails and empty selectedFiles', () => {
            const files: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true }            ];
            component.thumbnails = files;
            component.selectedFiles = [{ id: 1 }];
            (component as any).clearThumbnailSelections();
            expect(files[0].isSelected).toBe(false);
            expect(files[1].isSelected).toBe(false);
            expect(component.selectedFiles).toEqual([]);
        });

        it('should handle null thumbnails gracefully', () => {
            component.thumbnails = null;
            component.selectedFiles = [{ id: 1 }];
            (component as any).clearThumbnailSelections();
            expect(component.selectedFiles).toEqual([]);
        });
    });

    describe('selectedLayout setter', () => {
        it('should reset selections when layout changes', () => {
            component.selectedIds = [1, 2, 3];
            component.selectedFiles = [{ id: 1 }];
            component.currentSearch = 'test';
            const mockResponse = { body: [] };
            jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(new HttpResponse(mockResponse)));
            
            component.selectedLayout = { id: 2 };
            
            expect(component.currentSearch).toBeNull();
            expect(component.layout.id).toBe(2);
        });
    });

    describe('search behavior', () => {
        it('should preserve selections when search is performed', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: false },
                { id: 3, isSelected: true }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1, 3];
            component.selectedFiles = [initialFiles[0], initialFiles[2]];
            
            const searchResults: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 3, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: searchResults })));
            jest.spyOn(component, 'emitSelectedFiles');
            
            component.currentSearch = 'test';
            component.requestParams = component.getRequestParams();
            (component as any).getLocationLayouts();
            
            expect(searchResults[0].isSelected).toBe(true);
            expect(searchResults[1].isSelected).toBe(true);
            expect(component.selectedFiles).toHaveLength(2);
            expect(component.selectedFiles.find(f => f.id === 1)).toEqual(searchResults[0]);
            expect(component.selectedFiles.find(f => f.id === 3)).toEqual(searchResults[1]);
            expect(component.selectedIds).toEqual([1, 3]);
            expect(component.emitSelectedFiles).toHaveBeenCalled();
        });

        it('should preserve selections for files not in search results', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true },
                { id: 3, isSelected: true }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1, 2, 3];
            component.selectedFiles = initialFiles;
            
            const searchResults: ILayoutFile[] = [
                { id: 1, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: searchResults })));
            
            component.currentSearch = 'test';
            component.requestParams = component.getRequestParams();
            (component as any).getLocationLayouts();
            
            expect(searchResults[0].isSelected).toBe(true);
            expect(component.selectedIds).toEqual([1, 2, 3]);
            expect(component.selectedFiles).toHaveLength(3);
            expect(component.selectedFiles.find(f => f.id === 1)).toEqual(searchResults[0]);
            expect(component.selectedFiles.find(f => f.id === 2)).toBeDefined();
            expect(component.selectedFiles.find(f => f.id === 3)).toBeDefined();
        });

        it('should allow selecting new file in search results while preserving previous selections', () => {
            component.selectedIds = [1, 2];
            component.selectedFiles = [
                { id: 1 },
                { id: 2 }            ];
            const searchResults: ILayoutFile[] = [
                { id: 3, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: searchResults })));
            
            component.currentSearch = 'test';
            component.requestParams = component.getRequestParams();
            (component as any).getLocationLayouts();
            expect(searchResults[0].isSelected).toBe(false);
            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.selectedFiles).toHaveLength(2);
            searchResults[0].isSelected = true;
            component.thumbnails = searchResults;
            component.onSelect();
            expect(component.selectedIds).toEqual([1, 2, 3]);
            expect(component.selectedFiles).toHaveLength(3);
            expect(component.selectedFiles.find(f => f.id === 1)).toBeDefined();
            expect(component.selectedFiles.find(f => f.id === 2)).toBeDefined();
            expect(component.selectedFiles.find(f => f.id === 3)).toEqual(searchResults[0]);
        });
    });

    describe('listenToSearchChanges', () => {
        it('should update currentSearch and call getLocationLayouts when search changes', () => {
            const files: ILayoutFile[] = [{ id: 1 }];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: files })));
            jest.spyOn(component as any, 'getLocationLayouts');
            
            component.ngOnInit();
            searchSubject.next('test search');
            
            expect(component.currentSearch).toBe('test search');
            expect((component as any).getLocationLayouts).toHaveBeenCalled();
        });

        it('should preserve selections when search changes', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: false }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1];
            component.selectedFiles = [initialFiles[0]];
            
            const searchResults: ILayoutFile[] = [
                { id: 1, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: searchResults })));
            
            component.ngOnInit();
            searchSubject.next('test');
            
            expect(searchResults[0].isSelected).toBe(true);
            expect(component.selectedFiles).toHaveLength(1);
            expect(component.selectedFiles[0].id).toBe(1);
        });

        it('should preserve selections for files not in search results', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1, 2];
            component.selectedFiles = initialFiles;
            const searchResults: ILayoutFile[] = [
                { id: 3, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: searchResults })));
            
            component.ngOnInit();
            searchSubject.next('test');
            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.selectedFiles).toHaveLength(2);
            expect(component.selectedFiles.find(f => f.id === 1)).toBeDefined();
            expect(component.selectedFiles.find(f => f.id === 2)).toBeDefined();
        });
    });

    describe('listenToFilesRefresh', () => {
        it('should call getLocationLayouts when files refresh', () => {
            const files: ILayoutFile[] = [{ id: 1 }];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: files })));
            jest.spyOn(component as any, 'getLocationLayouts');
            
            component.ngOnInit();
            filesRefreshSubject.next();
            
            expect((component as any).getLocationLayouts).toHaveBeenCalled();
        });

        it('should preserve selections when files refresh', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1, 2];
            component.selectedFiles = initialFiles;
            
            const refreshedFiles: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 2, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: refreshedFiles })));
            
            component.ngOnInit();
            filesRefreshSubject.next();
            
            expect(refreshedFiles[0].isSelected).toBe(true);
            expect(refreshedFiles[1].isSelected).toBe(true);
            expect(component.selectedFiles).toHaveLength(2);
            expect(component.selectedFiles.find(f => f.id === 1)).toEqual(refreshedFiles[0]);
            expect(component.selectedFiles.find(f => f.id === 2)).toEqual(refreshedFiles[1]);
        });

        it('should preserve selections for files not in refresh results', () => {
            const initialFiles: ILayoutFile[] = [
                { id: 1, isSelected: true },
                { id: 2, isSelected: true },
                { id: 3, isSelected: true }            ];
            component.thumbnails = initialFiles;
            component.selectedIds = [1, 2, 3];
            component.selectedFiles = initialFiles;
            const refreshedFiles: ILayoutFile[] = [
                { id: 1, isSelected: false },
                { id: 2, isSelected: false }            ];
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: refreshedFiles })));
            
            component.ngOnInit();
            filesRefreshSubject.next();
            expect(component.selectedIds).toEqual([1, 2, 3]);
            expect(component.selectedFiles).toHaveLength(3);
            expect(component.selectedFiles.find(f => f.id === 3)).toBeDefined();
        });
    });
});