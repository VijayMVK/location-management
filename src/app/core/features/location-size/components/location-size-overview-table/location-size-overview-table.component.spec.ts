import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { LocationSizeOverviewTableComponent } from './location-size-overview-table.component';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { AccountService } from 'app/core/services/account.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { HelperService } from 'app/core/services/helper.service';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { Table, TableModule } from 'primeng/table';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { Injectable, NO_ERRORS_SCHEMA } from '@angular/core';
import Spy = jest.Mock;
import { MultiSelect } from 'primeng/multiselect';
import { ILocationSizeGeneralInfo } from 'app/shared/models/location-size-general-info.model';
import { DATA_ACCURACY_STATUS } from 'app/shared/constants/location-size-data-accuracy-status.constants';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { AlertService } from 'app/core/services/alert.service';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { OverlayPanel } from 'primeng/overlaypanel';
import { LocationSizeOverviewFilters } from 'app/shared/models/location-size-overview-filters.model';
import { resetTime } from 'app/shared/constants/datepicker-formats.constants';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { RowSelectedPipe } from 'app/shared/pipes/row-selected.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch, faSave } from '@fortawesome/free-solid-svg-icons';
import { LOCATION_SIZE_NO_SQM_KPI_FILTER } from 'app/shared/constants/location-size-overview-kpis.constants';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeSpecificFiltersService } from 'app/core/features/location-size/services/location-size-specific-filters.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';

export class MockActivatedRoute extends ActivatedRoute {
    constructor(parameters?: any) {
        super();
        this.queryParams = of(parameters);
        this.params = of(parameters);
        this.data = of({
            ...parameters,
            pagingParams: {
                page: 10,
                ascending: false,
                predicate: 'id'
            }
        });
    }
}

@Injectable()
export class MockRouter {
    navigateSpy: Spy;
    navigateByUrlSpy: Spy;
    url = '';
    public events = new Observable(observer => {
        observer.next('');
        observer.complete();
    });

    getCurrentNavigation() {
        return {
            extras: {
                state: {
                    location: {
                        id: 1
                    }
                }
            }
        };
    }
}

describe('LocationSizeOverviewTableComponent', () => {
    let component: LocationSizeOverviewTableComponent;
    let fixture: ComponentFixture<LocationSizeOverviewTableComponent>;

    let mockLocationSizeOverviewDataService: Partial<LocationSizeOverviewDataService>;
    let mockAccountService: Partial<AccountService>;
    let mockUserFiltersService: Partial<UserFiltersService>;
    let mockHelperService: Partial<HelperService>;
    let mockDialog: Partial<MatDialog>;
    let mockTable: Partial<Table>;
    let mockOverlayPanelUserFilters: any;
    let mockMultiSelect: Partial<MultiSelect>;
    let mockAlertService;
    let mockLockService: Partial<LockService>;
    let mockLockUtilsService: Partial<LockUtilsService>;
    let mockLocationSizeOverviewService: Partial<LocationSizeOverviewService>;

    beforeEach(waitForAsync(() => {
        mockLocationSizeOverviewDataService = {
            setTableRowsRefresh: jest.fn(),
            setExportDataSubject: jest.fn(),
            setCloseRightPanel: jest.fn(),
            getSelectedPeriod: jest.fn(() => of(new Date())),
            setCurrentKpiStatusList: jest.fn(() => of([])),
            getCurrentKpiStatusList: jest.fn(() => of([])),
            getCurrentSearch: jest.fn(() => of('')),
            getTableRowsRefresh: jest.fn(() => of('')),
        };

        mockAccountService = {
            identity: jest.fn(() => Promise.resolve({ login: 'user', id: 1 })),
        };

        mockMultiSelect = {
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };
        mockOverlayPanelUserFilters = {
            hide: jest.fn(),
        };
        mockTable = {
            reset: jest.fn(),
        };
        mockLockService = {
            activateLock: jest.fn().mockReturnValue(of(1)),
            deactivateLock: jest.fn().mockReturnValue(of({}))
        };
        mockLockUtilsService = {
            displayLockMessage: jest.fn()
        };
        mockLocationSizeOverviewService = {
            filterLocations: jest.fn().mockReturnValue(of(new HttpResponse({
                body: {
                    locations: {
                        content: [],
                        totalElements: 0
                    },
                    dropdowns: {}
                }
            })))
        };
        const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
        mockUserFiltersService = {
            saveUserFilters: jest.fn().mockReturnValue(of(mockFilters)),
            getUserFilters: jest.fn(() =>
                of(new HttpResponse({
                    body: { filters: JSON.stringify({ col1: true }) },
                    headers: null,
                    status: 200,
                    statusText: 'OK',
                    url: ''
                }))
            ),
        };

        mockHelperService = {
            setLabelOnEntity: jest.fn() as jest.MockedFunction<HelperService['setLabelOnEntity']>,
            detectChanges: jest.fn(),
            triggerSnackBar: jest.fn(),
            sort: jest.fn((predicate?: string, reverse?: number, defaultPredicate?: string) => {
                return [`${predicate}_${reverse || -1}`, defaultPredicate || 'id'];
            }),
        };

        mockDialog = {
            open: jest.fn(),
        };

        TestBed.configureTestingModule({
            imports: [
                TableModule,
                YesNoPipe,
                LocationSizeOverviewTableComponent,
                UnitConversionPipe,
                StatusPipe,
                UnitSymbolPipe,
                RowSelectedPipe,
                FontAwesomeModule
            ],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                UnitConversionPipe,
                { provide: LocationSizeOverviewDataService, useValue: mockLocationSizeOverviewDataService },
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: MultiSelect, useValue: mockMultiSelect },
                { provide: OverlayPanel, useValue: mockOverlayPanelUserFilters },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: HelperService, useValue: mockHelperService },
                LocationSizeSpecificFiltersService,
                LocationSizeDataMappingService,
                { provide: MatDialog, useValue: mockDialog },
                { provide: AlertService, useValue: mockAlertService },
                { provide: Table, useValue: mockTable },
                { provide: DatePipe },
                { provide: Router, useClass: MockRouter },
                { provide: LockService, useValue: mockLockService},
                { provide: LockUtilsService, useValue: mockLockUtilsService},
                SelectionService
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch, faSave);
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize lazyEvent', () => {
        const lazyLoadEvent = {
            sortField: 'field',
            sortOrder: 1,
            rows: 1
        };
        component.lazyLoad(lazyLoadEvent);
        expect(component.lazyLoadEvent).not.toBeUndefined();
    });

    it('should call ngOnInit and initialize component', () => {
        jest.spyOn(component, 'listenToPeriodChanges');
        jest.spyOn(component, 'listenToKpiSelection');
        jest.spyOn(component, 'listenToSearchChanges');
        jest.spyOn(component, 'listenToTableRefresh');
        jest.spyOn(component, 'getUserIdentity');

        component.ngOnInit();

        expect(component.listenToPeriodChanges).toHaveBeenCalled();
        expect(component.listenToKpiSelection).toHaveBeenCalled();
        expect(component.listenToSearchChanges).toHaveBeenCalled();
        expect(component.listenToTableRefresh).toHaveBeenCalled();
        expect(component.getUserIdentity).toHaveBeenCalled();
    });

    it('should set selectedPeriod when period changes', () => {
        const newPeriod = new Date('2024-01-01');
        mockLocationSizeOverviewDataService.getSelectedPeriod = jest.fn(() => of(newPeriod));

        component.listenToPeriodChanges();

        expect(component.selectedPeriod).toEqual(newPeriod);
    });

    it('should get the user identity', (done) => {
        component.getUserIdentity();
        setTimeout(() => {
            expect(component.account.login).toEqual('user');
            expect(mockUserFiltersService.getUserFilters).toHaveBeenCalled();
            done();
        }, 0);
    });

    it('should call setGridScrollableColumns and adjust columns', () => {
        component.userFilters = { filters: { someFilter: true } };
        component.setGridScrollableColumns();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    it('should call extractCurrentNavigation and set locationFromView', () => {
        const mockRouter = TestBed.inject(Router);
        const mockPeriod = new Date('2024-06-15T12:00:00.000Z');
        const mockNavigation = {
            extras: { state: { location: { id: 1, name: 'Location' }, period: mockPeriod } },
        };
        jest.spyOn(mockRouter, 'getCurrentNavigation').mockReturnValue(mockNavigation as any);

        component.extractCurrentNavigation();

        expect(component.selectedPeriod).toEqual(mockPeriod);
        expect(component.locationFromView).toEqual({
            locationId: 1,
            id: 1,
            name: 'Location',
        });
    });

    it('should handle empty filters correctly', () => {
        expect(component.hasEmptyFilters()).toBe(true);
    });

    it('should set scrollable columns based on user filters', () => {
        component.userFilters = { filters: { col1: true } };
        component.allCols = [{ field: 'col1', frozen: false, alwaysVisible: false }];
        component.setGridScrollableColumns();
        expect(component.isScrollable).toBeTruthy();
    });

    describe('setGridScrollableColumns', () => {
        it('should set isScrollable to true when columns are available', () => {
            component.userFilters = { filters: { locationType: true } };
            component.setGridScrollableColumns();

            expect(component.isScrollable).toBe(true);
        });
    });

    describe('lazyLoad', () => {
        it('should store the event and call populateLocationsTable', () => {
            jest.spyOn(component, 'populateLocationsTable');
            const event = { first: 0, rows: 10 };

            component.lazyLoad(event);

            expect(component.lazyLoadEvent).toBe(event);
            expect(component.populateLocationsTable).toHaveBeenCalled();
        });
    });

    describe('refreshTable', () => {
        it('should reset table and trigger table refresh', () => {
            component.locationsSizeTable = <any>{ first: 0 };
            component.lazyLoadEvent = { first: 5 };

            component.refreshTable();

            expect(component.locationsSizeTable.first).toBe(0);
            expect(component.lazyLoadEvent.first).toBe(0);
            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('emitTableData', () => {
        it('should prepare and emit table data', () => {
            const mockGetFilterParams = jest.spyOn(component, 'getFilterParams').mockImplementation();
            const mockSetExportDataSubject = jest.spyOn(component.locationSizeOverviewDataService, 'setExportDataSubject');

            component.emitTableData();

            expect(mockGetFilterParams).toHaveBeenCalled();
            expect(mockSetExportDataSubject).toHaveBeenCalled();
        });
    });

    describe('onError', () => {
        it('should call alertService error', () => {
            component.onError();
            expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not pe updated.');
        });
    });

    describe('onSuccess', () => {
        it('should call alertService success', () => {
            component.onSuccess();
            expect(mockAlertService.success).toHaveBeenCalledWith('Filters have been successfully saved!');
        });
    });

    describe('isEditDisabled', () => {
        it('should return true for past periods', () => {
            jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(true);
            expect(component.isEditDisabled()).toBe(true);
        });

        it('should return true for periods more than a year in advance', () => {
            jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(true);
            expect(component.isEditDisabled()).toBe(true);
        });

        it('should return false if conditions are not met', () => {
            jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(false);
            jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(false);
            expect(component.isEditDisabled()).toBe(false);
        });
    });

    it('should return true if selected period is more than a year in advance', () => {
        const aYearFromNow = new Date();
        component.selectedPeriod = new Date(aYearFromNow.setFullYear(aYearFromNow.getFullYear() + 2));
        expect(component.isSelectedPeriodMoreThanAYearInAdvance()).toBe(true);
    });

    it('should return false if selected period is within a year', () => {
        const aMonthFromNow = new Date();
        component.selectedPeriod = new Date(aMonthFromNow.setMonth(aMonthFromNow.getMonth() + 5));
        expect(component.isSelectedPeriodMoreThanAYearInAdvance()).toBe(false);
    });
    it('should return tooltip for editing in the past', () => {
        jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(true);
        expect(component.getEditTooltip()).toBe('Editing in the past is not allowed');
    });

    it('should return tooltip for editing more than a year in advance', () => {
        jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(true);
        expect(component.getEditTooltip()).toBe('Editing more than a year in advance is not allowed.');
    });

    it('should return default tooltip', () => {
        jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(false);
        jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(false);
        expect(component.getEditTooltip()).toBe('Edit Location Size');
    });
    it('should trigger snackbar when editing is not allowed', () => {
        jest.spyOn(component, 'isEditDisabled').mockReturnValue(true);
        jest.spyOn(component, 'triggerSnackBar');

        component.selectLocation({} as ILocationSizeGeneralInfo, RIGHT_PANEL_OPENING_MODS.EDIT);

        expect(component.triggerSnackBar).toHaveBeenCalled();
    });

    it('should return true if selectedPeriod is in the past', () => {
        const pastDate = new Date('2023-01-01');
        const today = new Date('2024-01-01');
        component.selectedPeriod = pastDate;
        getFirstDayOfMonth(today);
        resetTime(today);
        expect(component.isSelectedPeriodInThePast()).toBe(true);
    });

    it('should return false if selectedPeriod is today or in the future', () => {
        const futureDate = new Date('2099-01-01');
        component.selectedPeriod = futureDate;
        expect(component.isSelectedPeriodInThePast()).toBe(false);
    });

    it('should call initializePanel when editing is allowed', () => {
        jest.spyOn(component, 'isEditDisabled').mockReturnValue(false);
        jest.spyOn(component, 'initializePanel');
        component.selectLocation({} as ILocationSizeGeneralInfo, RIGHT_PANEL_OPENING_MODS.EDIT);
        expect(component.initializePanel).toHaveBeenCalled();
    });

    it('should call activateLock and open the right panel', () => {
        const location = { locationId: 1, sizeId: 1 } as ILocationSizeGeneralInfo;
        jest.spyOn(component, 'isRightPanelInEditMode').mockReturnValue(true);
        jest.spyOn(mockLockService, 'activateLock').mockReturnValue(of(1));
        jest.spyOn(component, 'openRightPanel');
        component.initializePanel(RIGHT_PANEL_OPENING_MODS.EDIT, location);
        expect(mockLockService.activateLock).toHaveBeenCalled();
        expect(component.openRightPanel).toHaveBeenCalled();
    });

    it('should open the right panel from view', () => {
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;
        jest.spyOn(mockLockService, 'activateLock').mockReturnValue(of(1));
        jest.spyOn(component, 'openRightPanel');
        component.initializePanel(RIGHT_PANEL_OPENING_MODS.VIEW, location);
        expect(component.openRightPanel).toHaveBeenCalled();
    });

    it('should handle 400 error and display lock message', () => {
        const location: ILocationSizeGeneralInfo = { locationId: 1, sizeId: 1 };
        const openingMode = 'EDIT';
        const errorResponse = {
            status: 400,
            error: { message: 'Lock error' }
        };
        jest.spyOn(component, 'isRightPanelInEditMode').mockReturnValue(true);
        jest.spyOn(mockLockService, 'activateLock').mockReturnValue(throwError(() => errorResponse));
        jest.spyOn(component, 'openRightPanel').mockImplementation();
        component.initializePanel(openingMode, location);
        expect(mockLockService.activateLock).toHaveBeenCalled();
        expect(component.rightPanelOpeningMode).toBeNull();
        expect(component.openRightPanel).not.toHaveBeenCalled();
    });

    it('should return locationId when available', () => {
        const index = 1;
        const item = { locationId: 456, id: 123, name: 'Test Item' };
        const result = component.rowTrackById(index, item);
        expect(result).toBe(item.locationId);
    });

    it('should fall back to id when locationId is missing', () => {
        const index = 2;
        const item = { id: 789, name: 'Test Item 2' };
        const result = component.rowTrackById(index, item);
        expect(result).toBe(item.id);
    });

    it('should return regions from response for region field', () => {
        const mockResp = { body: { dropdowns: { regions: [{ id: 1, name: 'region1' }] } } } as HttpResponse<any>;

        const result = component.getMultiselectValuesByColumnField('region', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.regions);
    });

    it('should return subregions from response for subregion field', () => {
        const mockResp = { body: { dropdowns: { subregions: [{ id: 1, name: 'subregion1' }] } } } as HttpResponse<any>;

        const result = component.getMultiselectValuesByColumnField('subregion', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.subregions);
    });

    it('should return countries from response for country field', () => {
        const mockResp = { body: { dropdowns: { countries: [{ id: 1, name: 'country1' }] } } } as HttpResponse<any>;

        const result = component.getMultiselectValuesByColumnField('country', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.countries);
    });

    it('should return companies from response for company field', () => {
        const mockResp = { body: { dropdowns: { companies: [{ id: 1, name: 'company1' }] } } } as HttpResponse<any>;

        const result = component.getMultiselectValuesByColumnField('company', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.companies);
    });

    it('should return empty array for unknown field', () => {
        const mockResp = { body: { dropdowns: {} } } as HttpResponse<any>;

        const result = component.getMultiselectValuesByColumnField('unknownField', mockResp);

        expect(result).toEqual([]);
    });
    it('should return true if right panel is in edit mode', () => {
        component.rightPanelOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
        expect(component.isRightPanelInEditMode()).toBe(true);
    });

    it('should return false if right panel is not in edit mode', () => {
        component.rightPanelOpeningMode = 'VIEW';
        expect(component.isRightPanelInEditMode()).toBe(false);
    });
    it('should emit right panel open event', () => {
        const panelSpy = jest.spyOn(component.rightPanelOpened, 'emit');
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;

        component.openRightPanel(location, 'EDIT');

        expect(panelSpy).toHaveBeenCalledWith({
            location,
            openingMode: 'EDIT',
            period: expect.any(Date)
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return dropdown values from DATA_ACCURACY_STATUS constants for dataAccuracyStatus', () => {
            const values = component.getMultiselectValuesByColumnField(
                'dataAccuracyStatus',
                new HttpResponse({
                    body: {
                        dropdowns: {
                            dataAccuracyStatuses: [],
                            companies: [],
                            countries: [],
                            regions: [],
                            subregions: [],
                            locationTypes: [],
                            locationStatuses: [],
                            reportingActiveStatuses: []
                        }
                    }
                })
            );
            expect(values).toEqual([
                { id: 'Unverified', code: 'Unverified', name: 'Unverified' },
                { id: 'Estimated', code: 'Estimated', name: 'Estimated' },
                { id: 'Verified', code: 'Verified', name: 'Verified' }
            ]);
        });

        it('should return empty array for unknown fields', () => {
            const values = component.getMultiselectValuesByColumnField('unknownField', {} as HttpResponse<any>);
            expect(values).toEqual([]);
        });

        it('should return empty array when known dropdown field is missing from response', () => {
            const emptyResp = {} as HttpResponse<any>;
            expect(component.getMultiselectValuesByColumnField('locationType', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('locationStatus', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('region', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('subregion', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('country', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('company', emptyResp)).toEqual([]);
            expect(component.getMultiselectValuesByColumnField('reportingActiveStatus', emptyResp)).toEqual([]);
        });
    });

    describe('getClassByDataAccuracyStatus', () => {
        it('should return the correct class for each dataAccuracyStatus', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.UNVERIFIED })).toBe('unverified');
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.ESTIMATED })).toBe('estimated');
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.VERIFIED })).toBe('verified');
        });

        it('should return an empty string for unknown status', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: 'unknownStatus' })).toBe('');
        });

        it('should set default to UNVERIFIED, if status is unavailable', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: undefined })).toBe('unverified');
        });
    });

    it('should filter existing filters based on responseValues and set options if none remain', () => {
        const column = { filterField: 'company', filterOptions: 'companyOptions', labelComposition: ['name'] } as any;
        const responseValues = [{ id: 1, name: 'Europe' } as any];
        component.filters = {
            company: [{ id: 1, name: 'Europe' }, { id: 2, name: 'Other' }]
        };
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.company).toEqual([{ id: 1, name: 'Europe' } as any]);
        expect(component.companyOptions).toEqual([]);
    });

    it('should not update options if filters still exist after filtering', () => {
        const column = { filterField: 'company', filterOptions: 'companyOptions', labelComposition: ['name'] } as any;
        const responseValues = [{ id: 1, name: 'Company 1' } as any];
        component.filters = { company: [{ id: 1, name: 'Company 1' }] };
        component.companyOptions = [{ id: 1, name: 'existing' } as any];
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.company).toEqual([{ id: 1, name: 'Company 1' }]);
        expect(component.companyOptions).toEqual([{ id: 1, name: 'existing' }]);
    });

    it('should set options if no filters exist for field', () => {
        const column = { filterField: 'country', filterOptions: 'countryOptions', labelComposition: ['label'] } as any;
        const responseValues = [{ id: 10, name: 'USA' } as any];
        component.filters = {};
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.countryOptions).toEqual(responseValues);
    });

    it('should set options if filter field exists but becomes empty after filtering', () => {
        const column = { filterField: 'country', filterOptions: 'countryOptions', labelComposition: ['label'] } as any;
        const responseValues = [{ id: 3, name: 'USA' } as any];
        component.filters = {
            country: [{ id: 99, name: 'Unknown' }]
        };
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.country).toEqual([]);
        expect(component.countryOptions).toEqual(responseValues);
    });

    describe('mapMultiselectFilters', () => {
        it('should set options for multiselect columns from response', () => {
            component.allCols = [{ filterType: 'multiselect', field: 'company', filterOptions: 'companyOptions', type: 'object' }];
            const mockResp = new HttpResponse({
                body: {
                    dropdowns: {
                        companies: [{ id: '130', name: 'FR10 - WDFG France SNC' }],
                        countries: [],
                        regions: [],
                        subregions: [],
                        locationTypes: [],
                        locationStatuses: [],
                        reportingActiveStatuses: [],
                        dataAccuracyStatuses: []
                    }
                }
            });
            component.mapMultiselectFilters(mockResp);
            expect(component.companyOptions).toEqual([{ id: '130', name: 'FR10 - WDFG France SNC' }]);
        });

        it('should keep only matching filtered items after normalization', () => {
            component.allCols = [{ filterType: 'multiselect', field: 'company', filterOptions: 'companyOptions', type: 'object' }];
            component.filters = { company: [{ id: 130 }, { id: 999 }] };
            const mockResp = new HttpResponse({
                body: {
                    dropdowns: {
                        companies: [{ id: 130, code: 'FR10', name: 'FR10 - WDFG France SNC' }],
                        countries: [],
                        regions: [],
                        subregions: [],
                        locationTypes: [],
                        locationStatuses: [],
                        reportingActiveStatuses: [],
                        dataAccuracyStatuses: []
                    }
                }
            });

            component.mapMultiselectFilters(mockResp);

            expect(component.filters.company).toEqual([{ id: 130 }, { id: 999 }]);
            expect(component.companyOptions).toEqual([{ id: 130, code: 'FR10', name: 'FR10 - WDFG France SNC' }]);
        });
    });

    describe('closeSelectableFields', () => {
        it('should close all fields in queryList', () => {
            const mockField1 = { close: jest.fn() };
            const mockField2 = { close: jest.fn() };
            const mockEvent = { target: document.createElement('div') };
            const mockQueryList = {
                toArray: () => [mockField1, mockField2]
            } as any;
            component.closeSelectableFields(mockQueryList, mockEvent);
            expect(mockField1.close).toHaveBeenCalledWith(mockEvent);
            expect(mockField2.close).toHaveBeenCalledWith(mockEvent);
        });
    });

    describe('listenToKpiSelection', () => {
        it('should handle empty response', () => {
            mockLocationSizeOverviewDataService.getCurrentKpiStatusList = jest.fn(() => of([]));

            component.listenToKpiSelection();

            expect(component.currentSearch).toEqual(null);
        });

        it('should handle valid response', () => {
            const mockResponse = [LOCATION_SIZE_NO_SQM_KPI_FILTER];
            mockLocationSizeOverviewDataService.getCurrentKpiStatusList = jest.fn(() => of(mockResponse));

            component.listenToKpiSelection();

            expect(component.kpiStatusList).toEqual(mockResponse);
            expect(component.currentSearch).toBeNull();
        });
    });

    describe('listenToSearchChanges', () => {
        it('should update currentSearch and requestParams', () => {
            const mockSearch = 'test search';
            mockLocationSizeOverviewDataService.getCurrentSearch = jest.fn(() => of(mockSearch));

            component.listenToSearchChanges();

            expect(component.currentSearch).toBe(mockSearch);
        });
    });

    describe('listenToTableRefresh', () => {
        it('should refresh table on success message', () => {
            const successMessage = 'Success';
            mockLocationSizeOverviewDataService.getTableRowsRefresh = jest.fn(() => of(successMessage));
            jest.spyOn(component, 'getRequestParams').mockReturnValue({});
            jest.spyOn(component, 'populateLocationsTable');

            component.listenToTableRefresh();

            expect(component.getRequestParams).toHaveBeenCalledWith(component.lazyLoadEvent);
            expect(component.populateLocationsTable).toHaveBeenCalled();
        });
    });

    describe('getRequestParams', () => {
        it('should return correct params with event', () => {
            const mockEvent = { first: 10, rows: 20, sortField: 'name', sortOrder: 1 };
            jest.spyOn(component, 'getFilterParams');

            const result = component.getRequestParams(mockEvent);

            expect(result).toBeDefined();
            expect(component.getFilterParams).toHaveBeenCalledWith(result);
        });

        it('should return correct params without event', () => {
            jest.spyOn(component, 'getFilterParams');

            const result = component.getRequestParams();

            expect(result).toBeDefined();
            expect(component.getFilterParams).toHaveBeenCalledWith(result);
        });
    });

    describe('getFilterParams', () => {
        it('should return early when filters are empty', () => {
            component.filters = new LocationSizeOverviewFilters();
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams).toEqual({});
        });

        it('should handle text filter fields', () => {
            component.allCols = [{ filterType: 'text', filterField: 'name' }];
            component.filters = { name: 'test' } as any;
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams['name']).toBe('test');
        });

        it('should handle multiselect filter fields', () => {
            component.allCols = [{ filterType: 'multiselect', filterField: 'region', type: 'object' }];
            component.filters = { region: [{ id: 1 }] } as any;
            const mockParams = {};
            jest.spyOn(component, 'getParamsFromObjectMultiselect');

            component.getFilterParams(mockParams);

            expect(component.getParamsFromObjectMultiselect).toHaveBeenCalled();
        });

        it('should handle date range filter fields', () => {
            component.allCols = [{ filterType: 'dateRange', filterField: 'dateRange' }];
            component.filters = { dateRange: [new Date('2024-01-01'), new Date('2024-01-31')] } as any;
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams['dateRange']).toBeDefined();
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should add regionIds to params', () => {
            const col = { filterField: 'region' };
            const params = {};
            component.filters = { region: [{ id: 1 }, { id: 2 }] } as any;

            component.getParamsFromObjectMultiselect(col, params);

            expect(params['regionIds']).toEqual([1, 2]);
        });
    });

    describe('populateLocationsTable', () => {
        it('should populate table with response data', () => {
            const mockResponse = new HttpResponse({
                body: {
                    locations: {
                        content: [{ locationId: 1, name: 'Location 1' }],
                        totalElements: 1
                    },
                    dropdowns: {
                        locationTypes: []
                    }
                }
            });
            component.locationsSizeTable = { first: 0 } as any;
            jest.spyOn(component.locationSizeOverviewService, 'filterLocations').mockReturnValue(of(mockResponse));
            jest.spyOn(component.locationSizeOverviewDataService, 'setExportDataSubject').mockImplementation();
            jest.spyOn(component, 'mapMultiselectFilters');
            jest.spyOn(component, 'emitTableData');

            component.populateLocationsTable();

            expect(component.tableRows).toHaveLength(1);
            expect(component.totalRecords).toBe(1);
            expect(component.mapMultiselectFilters).toHaveBeenCalledWith(mockResponse);
            expect(component.emitTableData).toHaveBeenCalled();
        });
    });

    describe('clearFilters', () => {
        it('should reset filters and table', () => {
            component.filters = { name: 'test' };
            component.locationsSizeTable = { reset: jest.fn() } as any;
            jest.spyOn(component, 'clearColumnFilters');

            component.clearFilters();

            expect(component.locationsSizeTable.reset).toHaveBeenCalled();
            expect(component.clearColumnFilters).toHaveBeenCalled();
        });
    });

    describe('clearColumnFilters', () => {
        it('should clear all multiselect filter values', () => {
            const mockMultiSelect1 = { value: ['option1'] };
            const mockMultiSelect2 = { value: ['option2'] };
            component.multiselectFilters = [mockMultiSelect1, mockMultiSelect2] as any;
            component.clearColumnFilters();

            expect(mockMultiSelect1.value).toEqual([]);
            expect(mockMultiSelect2.value).toEqual([]);
        });
    });

    describe('closeRightPanel', () => {
        it('should open discard changes dialog', () => {
            const mockDialogRef = { afterClosed: jest.fn(() => of(true)) };
            mockDialog.open = jest.fn().mockReturnValue(mockDialogRef);

            component.closeRightPanel();

            expect(mockDialog.open).toHaveBeenCalledWith(expect.any(Function), {
                width: component.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });
    });

    describe('triggerSnackBar', () => {
        it('should call helperService triggerSnackBar', () => {
            const message = 'Test message';

            component.triggerSnackBar(message);

            expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(message, 5, 'dismissable');
        });
    });

    describe('getMultiselectValuesByColumnField additional cases', () => {
        it('should return empty array for locationType when dropdowns array is empty', () => {
            const result = component.getMultiselectValuesByColumnField(
                'locationType',
                { body: { dropdowns: { locationTypes: [] } } } as HttpResponse<any>
            );
            expect(result).toEqual([]);
        });

        it('should return empty array for locationStatus when dropdowns array is empty', () => {
            const result = component.getMultiselectValuesByColumnField(
                'locationStatus',
                { body: { dropdowns: { locationStatuses: [] } } } as HttpResponse<any>
            );
            expect(result).toEqual([]);
        });

        it('should return reportingActiveStatuses for reportingActiveStatus field', () => {
            const mockResp = {
                body: {
                    dropdowns: {
                        reportingActiveStatuses: [
                            { id: 1, name: 'Active' },
                            { id: 2, name: 'Inactive' }
                        ]
                    }
                }
            } as HttpResponse<any>;
            const result = component.getMultiselectValuesByColumnField('reportingActiveStatus', mockResp);
            expect(result).toEqual(mockResp.body.dropdowns.reportingActiveStatuses);
        });
    });

    describe('mapConstantValuesToDropdown', () => {
        it('should map non-empty values array to dropdown objects', () => {
            const values = (component as any).mapConstantValuesToDropdown(['A', 'B']);
            expect(values).toEqual([
                { id: 'A', code: 'A', name: 'A' },
                { id: 'B', code: 'B', name: 'B' }
            ]);
        });

        it('should return empty array when values is an empty array', () => {
            const values = (component as any).mapConstantValuesToDropdown([]);
            expect(values).toEqual([]);
        });

        it('should return empty array when values is undefined', () => {
            const values = (component as any).mapConstantValuesToDropdown(undefined);
            expect(values).toEqual([]);
        });
    });

    describe('getUnitDisplayValue', () => {
        const row: ILocationSizeGeneralInfo = {
            totalCommercialSpace: 100.25,
            totalCommercialSpaceSqf: 1079.08,
            totalSqm: 100.25,
            totalSqf: 1079.08,
            totalFrontOfHouseSqm: 0,
            totalFrontOfHouseSqf: 0,
            unmappedSpace: 100.25,
            unmappedSpaceSqf: 1079.08,
        };

        it('should pick stored SQF values when unit is SQF', () => {
            component.unitOfMeasure = 'SQF';

            expect(component.getUnitDisplayValue(row, 'totalCommercialSpace')).toBe('1079.08');
            expect(component.getUnitDisplayValue(row, 'totalSqm')).toBe('1079.08');
            expect(component.getUnitDisplayValue(row, 'unmappedSpace')).toBe('1079.08');
        });

        it('should pick stored SQM values when unit is SQM', () => {
            component.unitOfMeasure = 'SQM';

            expect(component.getUnitDisplayValue(row, 'totalCommercialSpace')).toBe('100.25');
            expect(component.getUnitDisplayValue(row, 'totalSqm')).toBe('100.25');
        });
    });

});
