import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutVersionsTreeComponent } from './location-layout-versions-tree.component';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { AlertService } from 'app/core/services/alert.service';
import { of, Subject, throwError } from 'rxjs';
import { ILayoutVersion, LayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { TreeModule } from 'primeng/tree';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/core/features/location-layout/constants/location-layout-general.constants';

describe('LocationLayoutVersionsTreeComponent', () => {
    let component: LocationLayoutVersionsTreeComponent;
    let fixture: ComponentFixture<LocationLayoutVersionsTreeComponent>;
    let locationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let locationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let alertService: any;
    const mockLocationDetails = { id: 1 } as any;

    beforeEach(async () => {
        const dataServiceMock = {
            getFilesRefresh: jest.fn(),
            getVersionsTreeRefresh: jest.fn(),
            setLayouts: jest.fn(),
        };
        const viewServiceMock = {
            getLocationLayouts: jest.fn(),
        };
        alertService = {
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        await TestBed.configureTestingModule({
            imports: [LocationLayoutVersionsTreeComponent, TreeModule],
            providers: [
                { provide: LocationLayoutEditViewDataService, useValue: dataServiceMock },
                { provide: LocationLayoutEditViewService, useValue: viewServiceMock },
                { provide: AlertService, useValue: alertService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLayoutVersionsTreeComponent);
        component = fixture.componentInstance;
        locationLayoutEditViewDataService = TestBed.inject(LocationLayoutEditViewDataService) as jest.Mocked<LocationLayoutEditViewDataService>;
        locationLayoutEditViewService = TestBed.inject(LocationLayoutEditViewService) as jest.Mocked<LocationLayoutEditViewService>;

        component.locationDetails = mockLocationDetails;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call getLocationLayouts on init', () => {
        const mockLayouts: ILayoutVersion[] = [];
        locationLayoutEditViewDataService.getFilesRefresh.mockReturnValue(of());
        locationLayoutEditViewService.getLocationLayouts.mockReturnValue(of(new HttpResponse({ body: mockLayouts })));
        locationLayoutEditViewDataService.getVersionsTreeRefresh.mockReturnValue(of());
        const getLocationLayoutsSpy = jest.spyOn(component, 'getLocationLayouts');
        component.ngOnInit();
        expect(getLocationLayoutsSpy).toHaveBeenCalled();
    });

    it('should subscribe to files and version tree refresh events', () => {
        const filesRefresh$ = new Subject<void>();
        const versionsTreeRefresh$ = new Subject<void>();
        locationLayoutEditViewDataService.getFilesRefresh.mockReturnValue(filesRefresh$.asObservable());
        locationLayoutEditViewDataService.getVersionsTreeRefresh.mockReturnValue(versionsTreeRefresh$.asObservable());
        const mockLayouts: ILayoutVersion[] = [];
        locationLayoutEditViewService.getLocationLayouts.mockReturnValue(of(new HttpResponse({ body: mockLayouts })));
        component.ngOnInit();
        filesRefresh$.next();
        versionsTreeRefresh$.next();
        expect(locationLayoutEditViewDataService.getFilesRefresh).toHaveBeenCalled();
        expect(locationLayoutEditViewDataService.getVersionsTreeRefresh).toHaveBeenCalled();
        expect(locationLayoutEditViewService.getLocationLayouts).toHaveBeenCalled();
    });

    it('should emit an archive version when selected layout label is ARCHIVE_VERSIONS_NODE_NAME', (done) => {
        component.selectedLayout = { label: ARCHIVE_VERSIONS_NODE_NAME } as any;
        jest.spyOn(component.layoutSelected, 'next');
        component.onNodeSelect();
        setTimeout(() => {
            expect(component.layoutSelected.next).toHaveBeenCalledWith(new LayoutVersion(ARCHIVE_VERSIONS_NODE_NAME));
            done();
        });
    });

    it('should emit selected layout data when selected layout is not an archive version', (done) => {
        const mockLayoutData = { versionName: 'Version 1' };
        component.selectedLayout = {
            label: 'Version 1',
            data: mockLayoutData
        } as any;
        jest.spyOn(component.layoutSelected, 'next');
        component.onNodeSelect();
        setTimeout(() => {
            expect(component.layoutSelected.next).toHaveBeenCalledWith(mockLayoutData);
            done();
        });
    });

    it('should set tree layouts correctly when there are layouts', () => {
        const mockLayouts: ILayoutVersion[] = [
            { id: 1, versionName: 'Version 1', endDate: null } as ILayoutVersion,
            { id: 2, versionName: 'Version 2', endDate: '2021-01-01' } as unknown as ILayoutVersion
        ];
        locationLayoutEditViewService.getLocationLayouts.mockReturnValue(of(new HttpResponse({ body: mockLayouts })));
        component.getLocationLayouts();
        expect(component.treeLayouts.length).toBe(2);
        expect(component.treeLayouts[0].label).toBe('Location Layout');
        expect(component.treeLayouts[1].label).toBe('Archive Versions');
    });

    it('should set tree layouts correctly when there are layouts', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Mark error' }, status: 500 });
        locationLayoutEditViewService.getLocationLayouts.mockReturnValue(throwError(() => errorResponse));
        component.getLocationLayouts();
        expect(alertService.error).toHaveBeenCalledWith('Mark error', null, null);
    });
});