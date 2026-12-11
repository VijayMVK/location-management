import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewComponent } from './location-size-overview.component';
import { MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SelectionService } from 'app/shared/services/selection.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeSpecificFiltersService } from 'app/core/features/location-size/services/location-size-specific-filters.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizePermissionsService } from 'app/core/features/location-size/services/location-size-permissions.service';
import { LockService } from 'app/shared/services/lock.service';
import { IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faBan, faCheck, faDownload, faEdit, faExclamation, faEye, faFileExcel, faFilter, faPencilAlt, faPlus, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AccountService } from 'app/core/services/account.service';

describe('LocationSizeOverviewComponent', () => {
    let component: LocationSizeOverviewComponent;
    let fixture: ComponentFixture<LocationSizeOverviewComponent>;
    let mockUnitsOfMeasureBroadcastService: jest.Mocked<UnitsOfMeasureBroadcastService>;
    let mockLocationSizeOverviewService: jest.Mocked<LocationSizeOverviewService>;
    let mockUnitsOfMeasureService: jest.Mocked<UnitsOfMeasureService>;
    let mockDialog: jest.Mocked<MatDialog>;
    let mockLockService: jest.Mocked<LockService>;

    beforeEach(async () => {
        mockUnitsOfMeasureBroadcastService = {
            onUnitOfMeasureChanged: jest.fn().mockReturnValue(of({})),
            emitForbidUnitOfMeasureChange: jest.fn(),
        } as unknown as jest.Mocked<UnitsOfMeasureBroadcastService>;

        mockLocationSizeOverviewService = {
            deactivateLock: jest.fn().mockReturnValue(of({})),
            activateLock: jest.fn().mockReturnValue(of({})),
            getKpiInfo: jest.fn().mockReturnValue(of({})),
        } as unknown as jest.Mocked<LocationSizeOverviewService>;

        mockUnitsOfMeasureService = {
            getUnitOfMeasure: jest.fn().mockReturnValue(of({ body: 'm²' }))
        } as unknown as jest.Mocked<UnitsOfMeasureService>;

        mockDialog = {
            open: jest.fn()
        } as unknown as jest.Mocked<MatDialog>;

        mockLockService = {
            activateLock: jest.fn().mockReturnValue(of(1)),
            deactivateLock: jest.fn().mockReturnValue(of())
        } as unknown as jest.Mocked<LockService>;

        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [
                LocationSizeOverviewComponent,
                FontAwesomeModule,
                BrowserAnimationsModule
            ],
            providers: [
                { provide: UnitsOfMeasureBroadcastService, useValue: mockUnitsOfMeasureBroadcastService },
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                {
                    provide: LocationSizeOverviewDataService,
                    useValue: {
                        setCurrentSearch: jest.fn(),
                        setCurrentKpiStatusList: jest.fn(),
                        setExportDataSubject: jest.fn(),
                        setCloseRightPanel: jest.fn(),
                        setTableRowsRefresh: jest.fn(),
                        getCurrentKpiStatusList: jest.fn(() => of([])),
                        getExportDataSubject: jest.fn(() => of({ exportParams: {} })),
                        getSelectedPeriod: jest.fn(() => of(new Date())),
                        getKpisRefresh: jest.fn(() => of('')),
                        getCurrentSearch: jest.fn(() => of('')),
                        getTableRowsRefresh: jest.fn(() => of(''))
                    }
                },
                { provide: LocationSizeSpecificFiltersService, useValue: { addSpecificFilters: jest.fn(() => ({})) } },
                LocationSizeDataMappingService,
                LocationSizePermissionsService,
                {
                    provide: AccountService,
                    useValue: {
                        identity: jest.fn(() => Promise.resolve({ login: 'user', id: 1 })),
                        hasRole: jest.fn(() => false),
                        hasAuthority: jest.fn(() => true),
                        hasAnyAuthority: jest.fn(() => true)
                    }
                },
                { provide: UnitsOfMeasureService, useValue: mockUnitsOfMeasureService },
                { provide: MatDialog, useValue: mockDialog },
                DatePipe,
                provideHttpClient(), provideHttpClientTesting(),
                SelectionService,
                { provide: LockService, useValue: mockLockService },
                { provide: UnitConversionPipe, useValue: { transform: jest.fn((value) => value) } }
            ]
        }).compileComponents();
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
        fixture = TestBed.createComponent(LocationSizeOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should get unit of measure on init', () => {
        component.ngOnInit();

        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalled();
        expect(component.unitOfMeasure).toBe('m²');
    });

    it('should listen to unit of measure changes', () => {
        const unitChange$ = new Subject<void>();
        mockUnitsOfMeasureBroadcastService.onUnitOfMeasureChanged.mockReturnValue(unitChange$.asObservable());

        component.listenToUnitOfMeasureChanges();
        expect(mockUnitsOfMeasureBroadcastService.onUnitOfMeasureChanged).toHaveBeenCalled();

        unitChange$.next();
        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalledTimes(3);
    });

    it('should set right panel parameters and emit unit change based on mode', () => {
        const eventMock = {
            period: new Date(),
            openingMode: 'EDIT',
            location: { locationId: 'LOC001' }
        };

        component.setRightPanelParams(eventMock);

        expect(component.period).toEqual(eventMock.period);
        expect(component.openingMode).toBe('EDIT');
        expect(component.location).toEqual(eventMock.location);
        expect(mockUnitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange).toHaveBeenCalled();
    });

    it('should deactivate lock when deactivateLock is called', () => {
        const params: IDeactivateLockParams = {
            resourceType: RESOURCE_TYPE.LOCATION_SIZE
        };

        component.deactivateLock();

        expect(mockLockService.deactivateLock).toHaveBeenCalledWith(params);
    });

    it('should emit false on ngOnDestroy for forbidding unit change', () => {
        component.ngOnDestroy();
        expect(mockUnitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange).toHaveBeenCalledWith(false);
    });

    it('should call setRightPanelParams with correct values when onEditRequested is called', () => {
        const mockLocation = { locationId: 'LOC123', sizeId: 1 } as any;
        const period = new Date(2025, 8, 1);
        component.period = period;
        const setRightPanelParamsSpy = jest.spyOn(component, 'setRightPanelParams');
        component.onEditRequested(mockLocation);
        expect(setRightPanelParamsSpy).toHaveBeenCalledWith({
            period,
            openingMode: 'edit',
            location: mockLocation
        });
    });
});
