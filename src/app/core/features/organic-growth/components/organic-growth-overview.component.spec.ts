import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faBan, faCheck, faCopy, faDownload, faEdit, faExclamation, faEye, faFileExcel, faFilter, faPencilAlt, faPlus, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IPanel } from 'app/shared/models/organic-growth-general-info.model';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { LockService } from 'app/shared/services/lock.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { of } from 'rxjs';
import { OrganicGrowthOverviewComponent } from './organic-growth-overview.component';

describe('OrganicGrowthOverviewComponent', () => {
    let component: OrganicGrowthOverviewComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewComponent>;
    const editPanelData: IPanel = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.EDIT };
    const viewPanelData: IPanel = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW };
    let httpMock: HttpTestingController;
    let lockUtilsService: LockUtilsService;
    const lockUrl = '/api/sm/locks';
    const dataServiceMock = {
        setCurrentSearch: jest.fn(),
        getCurrentKpiStatusList: jest.fn().mockReturnValue(of([])),
        getCurrentSearch: jest.fn().mockReturnValue(of(''))
    };
    const storageServiceMock = {
        setObjectName: jest.fn(),
        isObjectInSessionStorage: jest.fn(),
        updateGlobalSearch: jest.fn()
    };

    beforeEach(async () => {
        TestBed.overrideComponent(OrganicGrowthOverviewComponent, {
            set: {
                template: ''
            }
        });

        await TestBed.configureTestingModule({
            imports: [BrowserAnimationsModule, OrganicGrowthOverviewComponent, FontAwesomeModule],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                SelectionService,
                { provide: GenericDataService, useValue: dataServiceMock },
                { provide: OverviewPageSessionStorageService, useValue: storageServiceMock }
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA]
        }).compileComponents();

        httpMock = TestBed.inject(HttpTestingController);
        lockUtilsService = TestBed.inject(LockUtilsService);
    });

    afterEach(() => {
        httpMock.verify();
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
            faCopy,
            faPencilAlt,
            faArrowRight);
        fixture = TestBed.createComponent(OrganicGrowthOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should have an initial panelData value of null', () => {
        expect(component.panelData).toBeUndefined();
    });

    it('should set panelData when toggling panel edit mode and lock is successful', () => {
        component.togglePanel(editPanelData);

        const request = httpMock.expectOne(req =>
            req.method === 'POST' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}/${editPanelData.id}`)
        );
        request.flush(null);

        expect(component.panelData).toEqual(editPanelData);

    });

    it('should not set panelData when toggling panel edit mode and lock fails', () => {
        const displayLockMessageSpy: jest.SpyInstance = jest.spyOn(lockUtilsService, 'displayLockMessage');

        component.togglePanel(editPanelData);

        const request = httpMock.expectOne(req =>
            req.method === 'POST' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}/${editPanelData.id}`)
        );
        request.flush({ message: 'locked' }, { status: 400, statusText: 'Bad Request' });

        expect(component.panelData).toBeUndefined();
        expect(displayLockMessageSpy).toHaveBeenCalled();
    });

    it('should set panelData when toggling panel view mode and deactivate previous', () => {
        component.togglePanel(viewPanelData);

        const request = httpMock.expectOne(req =>
            req.method === 'DELETE' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}`)
        );
        request.flush(null);

        expect(component.panelData).toEqual(viewPanelData);
    });

    it('should not set panelData when toggling panel with null and deactivate lock', () => {
        component.togglePanel(null);

        const request = httpMock.expectOne(req =>
            req.method === 'DELETE' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}`)
        );
        request.flush(null);

        expect(component.panelData).toBeNull();

    });

    it('should release lock on destroy', () => {
        const deactivateLockSpy = jest.spyOn(TestBed.inject(LockService), 'deactivateLock');

        component.ngOnDestroy();

        const request = httpMock.expectOne(req =>
            req.method === 'DELETE' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}`)
        );
        request.flush(null);

        expect(deactivateLockSpy).toHaveBeenCalledTimes(1);
    });

    it('should not attempt unlockRightPanel after destroy', () => {
        const deactivateLockSpy = jest.spyOn(TestBed.inject(LockService), 'deactivateLock');

        component.ngOnDestroy();

        const destroyRequest = httpMock.expectOne(req =>
            req.method === 'DELETE' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}`)
        );
        destroyRequest.flush(null);

        component['unlockRightPanel']();

        expect(deactivateLockSpy).toHaveBeenCalledTimes(1);
        httpMock.expectNone(req => req.method === 'DELETE' && req.url.endsWith(`${lockUrl}/${RESOURCE_TYPE.ORGANIC_GROWTH}`));
    });
});
