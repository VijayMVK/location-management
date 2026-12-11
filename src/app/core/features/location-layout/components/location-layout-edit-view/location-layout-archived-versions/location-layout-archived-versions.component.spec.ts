import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { LocationLayoutArchivedVersionsComponent } from './location-layout-archived-versions.component';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { LocationLayoutUtilsService } from '../../../services/location-layout-utils.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { HttpErrorResponse } from '@angular/common/http';
import { extractCustomErrorMessageFromBlob } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { ShareLayoutDialogComponent } from '../../location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import { TableModule } from 'primeng/table';
import { CalendarModule } from 'primeng/calendar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';

jest.mock('app/core/features/location-layout/constants/location-layout-general.constants', () => ({
    extractCustomErrorMessageFromBlob: jest.fn()
}));

describe('LocationLayoutArchivedVersionsComponent', () => {
    let component: LocationLayoutArchivedVersionsComponent;
    let fixture: ComponentFixture<LocationLayoutArchivedVersionsComponent>;
    let mockMatDialog: jest.Mocked<MatDialog>;
    let mockLocationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockLocationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let mockLocationLayoutOverviewService: jest.Mocked<LocationLayoutOverviewService>;
    let mockLocationLayoutUtilsService: jest.Mocked<LocationLayoutUtilsService>;
    let mockParsingInProgressService: jest.Mocked<ParsingInProgressService>;
    let mockHelperService: jest.Mocked<HelperService>;

    beforeEach(async () => {
        mockMatDialog = { open: jest.fn() } as unknown as jest.Mocked<MatDialog>;
        mockLocationLayoutEditViewService = { getArchivedLayouts: jest.fn() } as unknown as jest.Mocked<LocationLayoutEditViewService>;
        mockLocationLayoutEditViewDataService = { getCurrentSearch: jest.fn() } as unknown as jest.Mocked<LocationLayoutEditViewDataService>;
        mockLocationLayoutOverviewService = { downloadPackage: jest.fn() } as unknown as jest.Mocked<LocationLayoutOverviewService>;
        mockLocationLayoutUtilsService = { downloadPackage: jest.fn(), onErrorDownloadPackage: jest.fn() } as unknown as jest.Mocked<LocationLayoutUtilsService>;
        mockParsingInProgressService = { openParsingInProgressDialog: jest.fn(), closeParsingInProgressDialog: jest.fn() } as unknown as jest.Mocked<ParsingInProgressService>;
        mockHelperService = { sort: jest.fn(), detectChanges: jest.fn() } as unknown as jest.Mocked<HelperService>;
        mockLocationLayoutEditViewDataService.getCurrentSearch.mockReturnValue(of(''));

        await TestBed.configureTestingModule({
            imports: [
                TableModule,
                CalendarModule,
                MatButtonModule,
                MatIconModule,
                MatMenuModule,
                MatTooltipModule,
                FormsModule,
                ReactiveFormsModule,
                LocationLayoutArchivedVersionsComponent, ShareLayoutDialogComponent,
                FontAwesomeModule
            ],
            providers: [
                { provide: MatDialog, useValue: mockMatDialog },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: LocationLayoutOverviewService, useValue: mockLocationLayoutOverviewService },
                { provide: LocationLayoutUtilsService, useValue: mockLocationLayoutUtilsService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
                { provide: HelperService, useValue: mockHelperService },
                LocationManagementTrackByService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutArchivedVersionsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize filters on ngOnInit', () => {
        component.ngOnInit();
        expect(component.filters).toBeDefined();
    });

    it('should clear filters when clearFilters is called', () => {
        component.filters = { versionName: 'Layout 1' };
        component.clearFilters();
        expect(component.filters).toEqual({});
    });

    it('should call getArchivedLayouts and update tableRows on lazyLoad', () => {
        const mockResponse: any = {
            body: {
                content: [{ id: 1, versionName: 'Layout 1' }] as ILayoutVersion[],
                totalElements: 1
            }
        };
        const mockParams: any = { size: 10, locationId: 1, page: 0, sort: 'createdDate,desc' };
        mockLocationLayoutEditViewService.getArchivedLayouts.mockReturnValue(of(mockResponse));
        jest.spyOn(component, 'getRequestParams').mockReturnValue(mockParams);
        component.lazyLoad({ rows: 10, first: 0 });

        expect(mockLocationLayoutEditViewService.getArchivedLayouts).toHaveBeenCalledWith(mockParams);
        expect(component.tableRows).toEqual(mockResponse.body.content);
    });

    it('rowTrackById returns item.id', () => {
        expect(component.rowTrackById(0, { id: 99 })).toBe(99);
    });

    it('should download and close dialog on success', () => {
        const layout = { id: '123' } as any;
        const fakeBlob = new Blob(['abc'], { type: 'application/zip' });
        mockLocationLayoutOverviewService.downloadPackage.mockReturnValue(of(fakeBlob));

        component.downloadLayoutPackage(layout);

        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
        expect(mockLocationLayoutOverviewService.downloadPackage).toHaveBeenCalledWith({ ids: ['123'] });
        expect(mockLocationLayoutUtilsService.downloadPackage).toHaveBeenCalledWith(fakeBlob);
        expect(mockParsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should handle errors during downloadLayoutPackage', async () => {
        const mockErrorResponse = new HttpErrorResponse({
            error: 'error',
            status: 500,
            statusText: 'Server Error'
        });
        const mockCustomError = { message: 'Custom Error' };
        (extractCustomErrorMessageFromBlob as jest.Mock).mockResolvedValue(mockCustomError);
        mockLocationLayoutOverviewService.downloadPackage.mockReturnValue(throwError(() => mockErrorResponse));
        component.downloadLayoutPackage({ id: 1 } as ILayoutVersion);
        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should call openLayoutDetails and emit layoutDetailsOpened event', () => {
        jest.spyOn(component.layoutDetailsOpened, 'next');
        const layout = { id: 1, name: 'Layout 1' } as ILayoutVersion;
        component.openLayoutDetails(layout);
        expect(component.layoutDetailsOpened.next).toHaveBeenCalledWith(layout);
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should return for hasEmptyFilters when filters have values', () => {
        component.filters = { versionName: 'NonEmpty' } as any;

        expect((component as any).hasEmptyFilters()).toBe(false);
    });

    it('should emit when openLayoutDetails called with null', () => {
        const spy = jest.spyOn(component.layoutDetailsOpened, 'next');
        component.openLayoutDetails(null);
        expect(spy).toHaveBeenCalled();
    });

    it('should handle shareLayout dialog return value', fakeAsync(() => {
        const layout = { id: 1 } as ILayoutVersion;
        const fakeDialogRef = { afterClosed: () => of('shared') };
        mockMatDialog.open.mockReturnValue(fakeDialogRef as any);

        component.shareLayout(layout);
        tick();

        expect(mockMatDialog.open).toHaveBeenCalled();
        expect(mockLocationLayoutEditViewDataService.dialogRef).toBeNull();
    }));

    it('getFilterParams should format and append date fields', () => {
        const today = new Date(2024, 4, 7);
        component.filters = { createdDate: today } as any;
        component.gridCols = [{ filterField: 'createdDate', filterType: 'date' }] as any;
        const params: any = {};

        (component as any).getFilterParams(params);

        expect(params.createdDate).toBe('07/05/2024');
    });

    it('shareLayout should open dialog and reset dialogRef after close', fakeAsync(() => {
        const layout = { id: 7 } as ILayoutVersion;
        const fakeDialogRef = { afterClosed: () => of(null) };
        mockMatDialog.open.mockReturnValue(fakeDialogRef as any);

        component.shareLayout(layout);
        tick();

        expect(mockMatDialog.open).toHaveBeenCalledWith(ShareLayoutDialogComponent, expect.objectContaining({
            data: { ids: [7], isPackageLevel: true }
        }));
        expect(mockLocationLayoutEditViewDataService.dialogRef).toBeNull();
    }));

    it('should open share layout dialog and reset ref on close', fakeAsync(() => {
        const dialog = TestBed.inject(MatDialog);
        const openSpy = jest.spyOn(dialog, 'open').mockReturnValue({ afterClosed: () => of(true) } as any);

        const mockLayout = {
            id: 1,
            name: 'Mock Layout',
        };
        component.shareLayout(mockLayout as any);
        tick();
        expect(openSpy).toHaveBeenCalled();
    }));

});