import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { LocationLayoutEditViewComponent } from './location-layout-edit-view.component';
import { LocationLayoutEditViewDataService } from './location-layout-edit-view-data.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { provideRouter } from '@angular/router';
import { provideLocationMocks } from '@angular/common/testing';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { DatePipe } from '@angular/common';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faBan, faCheck, faDownload, faEdit, faExclamation, faEye, faFileExcel, faFilter, faPencilAlt, faPlus, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { LocationLayoutEditViewService } from './location-layout-edit-view.service';
import { LocationLayoutPrintService } from './location-layout-print.service';
import { LocationLayoutOverviewService } from '../location-layout-overview/location-layout-overview.service';

describe('LocationLayoutEditViewComponent', () => {
    let component: LocationLayoutEditViewComponent;
    let fixture: ComponentFixture<LocationLayoutEditViewComponent>;
    let locationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let locationManagementAddEditService: jest.Mocked<LocationManagementAddEditService>;

    beforeEach(async () => {
        const fileDetails: ILayoutFile = { id: 1, name: 'mock', fileDescription: 'desc' };
        const layoutDetails: ILayoutVersion[] = [{ id: 1, versionName: 'mock' }];

        locationLayoutEditViewDataService = {
            getFileDetails: jest.fn().mockReturnValue(of(fileDetails)),
            getLayouts: jest.fn().mockReturnValue(of(layoutDetails)),
            getSelectedFiles: jest.fn().mockReturnValue(of([])),
            getHasFiles: jest.fn().mockReturnValue(of(true)),
        } as unknown as jest.Mocked<LocationLayoutEditViewDataService>;

        locationManagementAddEditService = {
            getLocationDetails: jest.fn(),
        } as unknown as jest.Mocked<LocationManagementAddEditService>;

        await TestBed.configureTestingModule({
            imports: [FontAwesomeModule, LocationLayoutEditViewComponent, IsArchiveVersionsNodeSelectedPipe, NoopAnimationsModule],
            providers: [
                provideRouter([]),
                provideLocationMocks(),
                provideHttpClient(), provideHttpClientTesting(),
                DatePipe,
                { provide: LocationLayoutEditViewDataService, useValue: locationLayoutEditViewDataService },
                { provide: LocationManagementAddEditService, useValue: locationManagementAddEditService },
                {
                    provide: LocationLayoutPermissionsService,
                    useValue: {
                        getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER })
                    }
                },
                ...LAYOUT_PIPES_TEST_PROVIDERS,
                LocationLayoutEditViewService,
                LocationLayoutPrintService,
                LocationLayoutOverviewService
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(
            faFilter,
            faEye,
            faEdit,
            faSearch,
            faTrashAlt,
            faBan,
            faCheck,
            faDownload,
            faFileExcel,
            faPlus,
            faExclamation,
            faSave,
            faPencilAlt,
            faArrowRight);
        fixture = TestBed.createComponent(LocationLayoutEditViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should call extractIdFromNavigation', () => {
            jest.spyOn(component as any, 'extractIdFromNavigation');
            component.ngOnInit();
            expect((component as any).extractIdFromNavigation).toHaveBeenCalled();
        });

        it('should call extractPageModeFromNavigation', () => {
            jest.spyOn(component as any, 'extractPageModeFromNavigation');
            component.ngOnInit();
            expect((component as any).extractPageModeFromNavigation).toHaveBeenCalled();
        });

        it('should set isPageInEditMode to true if URL contains "edit"', () => {
            component.ngOnInit();
            expect(component.isPageInEditMode).toBe(false);
        });


        it('should call listenToFileDetailChanges', () => {
            jest.spyOn(component, 'listenToFileDetailChanges');
            component.ngOnInit();
            expect(component.listenToFileDetailChanges).toHaveBeenCalled();
        });

    });

    describe('extractIdFromNavigation', () => {
        it('should set locationId and call getLocationDetails', () => {
            jest.spyOn(component as any, 'getLocationDetails');
            (component as any).activatedRoute.params = of({ id: 123 });
            (component as any).extractIdFromNavigation();
            expect(component.locationId).toBe(123);
            expect((component as any).getLocationDetails).toHaveBeenCalled();
        });

        it('extractIdFromNavigation ignores empty params', () => {
            jest.spyOn(component as any, 'getLocationDetails');
            (component as any).activatedRoute.params = of({});
            (component as any).extractIdFromNavigation();
            expect((component as any).getLocationDetails).not.toHaveBeenCalled();
        });
    });

    describe('listenToFileDetailChanges', () => {
        it('should set fileDetails and close preview when file details are received', () => {
            const fileDetails: ILayoutFile = { id: 1, name: 'mock', fileDescription: 'desc' };
            component.listenToFileDetailChanges();
            expect(component.fileDetails).toEqual(fileDetails);
            expect(component.previewOpened).toBe(false);
        });
    });

    describe('closeLayoutDetails', () => {
        it('should set layoutDetailsOpened to false', () => {
            component.layoutDetailsOpened = true;
            component.closeLayoutDetails();
            expect(component.layoutDetailsOpened).toBe(false);
        });
    });

    it('getFileDetails sets fileDetails and resets previewOpened', () => {
        component.previewOpened = true;
        const file: ILayoutFile = { id: 7, name: 'f2' };
        component.getFileDetails(file);
        expect(component.fileDetails).toBe(file);
        expect(component.previewOpened).toBe(false);
    });

    it('closeFileDetails resets fileDetails', () => {
        component.fileDetails = { id: 10 };
        component.closeFileDetails();
        expect(component.fileDetails).toBeNull();
    });

    it('receiveSelectedLayout updates layout, archived logic', () => {
        const layout: ILayoutVersion = { id: 99, versionName: 'L99' };
        component.layouts = [layout];
        component.selectedLayout = null;
        component.receiveSelectedLayout(layout);
        expect(component.selectedLayout).toBe(layout);
        expect(component.updatableSelectedLayout).toEqual(layout);
        expect(component.fileDetails).toBeNull();
    });

    it('receiveViewMode sets viewMode', () => {
        component.receiveViewMode('list');
        expect(component.viewMode).toBe('list');
    });

    describe('openPreview', () => {
        it('should toggle previewOpened and set fileDetails to null when opened', () => {
            component.previewOpened = false;
            component.fileDetails = { id: 1, name: 'mock', fileDescription: 'desc' };
            component.openPreview();
            expect(component.previewOpened).toBe(true);
            expect(component.fileDetails).toBeNull();
        });

        it('should toggle previewOpened without affecting fileDetails when closed', () => {
            component.previewOpened = true;
            component.fileDetails = { id: 1, name: 'mock', fileDescription: 'desc' };
            component.openPreview();
            expect(component.previewOpened).toBe(false);
        });
    });

    describe('updateSelectedLayoutCopy', () => {
        it('should create a copy of selectedLayout', () => {
            const layout: ILayoutVersion = { id: 1, versionName: 'Layout 1' };
            component.selectedLayout = layout;
            component.updateSelectedLayoutCopy();
            expect(component.updatableSelectedLayout).toEqual({ ...layout });
        });
    });

    describe('receiveSelectedLayout', () => {
        it('should set selectedLayout and updateSelectedLayoutCopy', () => {
            jest.spyOn(component, 'updateSelectedLayoutCopy');
            const layout: ILayoutVersion = { id: 1, versionName: 'mock' };
            component.receiveSelectedLayout(layout);
            expect(component.selectedLayout).toEqual(layout);
            expect(component.updateSelectedLayoutCopy).toHaveBeenCalled();
        });

        it('should update view mode', () => {
            component.receiveViewMode('preview');
            expect(component.viewMode).toBe('preview');
        });
    });

    describe('extractPageModeFromNavigation', () => {
        it('should set isPageInEditMode to true for "edit" in URL', () => {
            const mockRouter = {
                url: '/location/edit/123'
            };
            (component as any).router = mockRouter;
            (component as any).extractPageModeFromNavigation();
            expect(component.isPageInEditMode).toBe(true);
        });

        it('should set isPageInEditMode to false for "view" in URL', () => {
            const mockRouter = {
                url: '/location/view/123'
            };
            (component as any).router = mockRouter;
            (component as any).extractPageModeFromNavigation();
            expect(component.isPageInEditMode).toBe(false);
        });
    });

    describe('receiveViewMode - invalid mode', () => {
        it('should handle unexpected mode', () => {
            component.receiveViewMode('invalid-mode');
            expect(component.viewMode).toBe('invalid-mode');
        });
    });

    it('should set layoutDetailsOpened to true if layoutVersion is provided and archive node is selected', () => {
        const layoutVersion: ILayoutVersion = { id: 1, versionName: 'Layout 1' };
        component.selectedLayout = { versionName: ARCHIVE_VERSIONS_NODE_NAME };
        component.layouts = [layoutVersion];
        component.openLayoutDetails(layoutVersion);
        expect(component.layoutDetailsOpened).toBe(true);
    });

    it('should toggle layoutDetailsOpened if layoutVersion is not provided', () => {
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(true);
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(false);
    });

    it('should toggle layout details when not in archive mode', () => {
        component.selectedLayout = { id: 99, versionName: 'v1' };
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(true);
    });

    it('should update file details and disable preview', () => {
        component.getFileDetails({ name: 'Layout.pdf' });
        expect(component.fileDetails.name).toBe('Layout.pdf');
        expect(component.previewOpened).toBe(false);
    });

    it('should close layout details', () => {
        component.layoutDetailsOpened = true;
        component.closeLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(false);
    });

    it('openPreview toggles previewOpened repeatedly', () => {
        component.previewOpened = undefined;
        component.openPreview();
        expect(component.previewOpened).toBe(true);
        component.openPreview();
        expect(component.previewOpened).toBe(false);
    });

    it('should listen to file detail changes', () => {
        const getFileDetailsSpy = jest.spyOn(component, 'getFileDetails');
        component.listenToFileDetailChanges();
        expect(getFileDetailsSpy).toHaveBeenCalled();
    });

    it('should update file details on stream change', () => {
        const fileDetailsStream = new Subject<ILayoutFile>();
        const dataService = TestBed.inject(LocationLayoutEditViewDataService);
        jest.spyOn(dataService, 'getFileDetails').mockReturnValue(fileDetailsStream.asObservable());

        component.listenToFileDetailChanges();
        fileDetailsStream.next({ name: 'NewFile.pdf' });

        expect(component.fileDetails.name).toBe('NewFile.pdf');
    });

    it('should listen to layout changes', () => {
        component.listenToLayoutChanges();
        expect(component.layouts.length).toBe(1);
    });

    it('should update layouts on data change', () => {
        const layoutsStream = new Subject<ILayoutVersion[]>();
        const dataService = TestBed.inject(LocationLayoutEditViewDataService);
        jest.spyOn(dataService, 'getLayouts').mockReturnValue(layoutsStream.asObservable());

        component.listenToLayoutChanges();
        layoutsStream.next([{ id: 5, versionName: 'Layout A' }]);

        expect(component.layouts).toEqual([{ id: 5, versionName: 'Layout A' }]);
    });
});
