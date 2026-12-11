import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { HttpResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';

import { LocationManagementOverviewTableComponent } from './location-management-overview-table.component';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { AlertService } from 'app/core/services/alert.service';
import { AccountService } from 'app/core/services/account.service';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { User } from 'app/shared/models/user.model';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { LocationOverviewFilters } from 'app/shared/models/location-overview-filters.model';
import { LazyLoadEvent } from 'primeng/api';
import { SHOP_COMPLETE_STATUS } from 'app/shared/constants/location-management-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { TableModule } from 'primeng/table';
import { LocationManagementOverviewService } from 'app/core/features/location-management/services/location-management-overview.service';
import { LocationManagementOverviewDataService } from 'app/core/features/location-management/services/location-management-overview-data.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { IDropdownResponse, ILocationDropdowns } from 'app/shared/models/location-management-dropdowns.model';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatDialog } from '@angular/material/dialog';
import { LocationManagementCopyStoreDialogComponent } from '../../../location-management-copy-store-dialog/location-management-copy-store-dialog.component';
import { WARNINGS_KPI_FILTER } from 'app/shared/constants/location-management-overview-kpis-constants';

describe('LocationManagementOverviewTableComponent', () => {
    let component: LocationManagementOverviewTableComponent;
    let fixture: ComponentFixture<LocationManagementOverviewTableComponent>;
    let mockHelperService: Partial<HelperService>;
    let mockLocationManagementOverviewService: Partial<LocationManagementOverviewService>;
    let mockLocationManagementOverviewDataService: Partial<LocationManagementOverviewDataService>;
    let mockLocationManagementPermissionsService: Partial<LocationManagementPermissionsService>;
    let mockOverviewPageSessionStorageService: Partial<OverviewPageSessionStorageService>;
    let mockUserFiltersService: Partial<UserFiltersService>;
    let mockLocationFormService: Partial<LocationFormService>;
    let mockAlertService: Partial<AlertService>;
    let mockAccountService: Partial<AccountService>;
    let mockRouter: Partial<Router>;
    let mockChangeDetectorRef: Partial<ChangeDetectorRef>;
    let dialog: jest.Mocked<MatDialog>;

    const mockUser: User = {
        login: 'testuser',
        id: 1
    };

    const mockUserFilters: IUserFilters = {
        login: 'testuser',
        screenName: 'Location Management',
        filters: {
            name: true,
            locationType: true,
            requestStatus: true
        } as any
    };

    const mockLocationData: ILocationGeneralInfo = {
        locationId: 1,
        name: 'Test Location',
        locationType: 'Airport',
        requestStatus: 'SUBMITTED',
        completeStatus: 'Complete',
        totalCommercialSpace: 1000,
        totalSqm: 1000
    } as ILocationGeneralInfo;

    beforeEach(async () => {
        mockHelperService = {
            detectChanges: jest.fn(),
            sort: jest.fn().mockReturnValue(['name,asc']),
            addLabelToElements: jest.fn(),
            addLabelAndSortByCode: jest.fn()
        };

        mockLocationManagementOverviewService = {
            filterLocations: jest.fn().mockReturnValue(of({
                body: {
                    locations: {
                        content: [mockLocationData],
                        totalElements: 1,
                        size: 10,
                        number: 0
                    },
                    dropdowns: {
                        regions: [],
                        subregions: [],
                        clusters: [],
                        divisions: [],
                        countries: [],
                        companies: [],
                        locationStatuses: [],
                        completeStatus: []
                    }
                }
            }))
        };

        mockLocationManagementOverviewDataService = {
            getCurrentSearch: jest.fn().mockReturnValue(of('test search')),
            getCurrentKpiStatusList: jest.fn().mockReturnValue(of(['SUBMITTED'])),
            setCurrentSearch: jest.fn(),
            setCurrentKpiStatusList: jest.fn(),
            setTableData: jest.fn()
        };

        mockLocationManagementPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'ADMIN' }),
            isEditDisabled: jest.fn().mockReturnValue(false)
        };

        mockOverviewPageSessionStorageService = {
            setObjectName: jest.fn(),
            isObjectInSessionStorage: jest.fn().mockReturnValue(false),
            readFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn().mockImplementation(() => component.requestParams = {}),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn()
        };

        mockUserFiltersService = {
            getUserFilters: jest.fn().mockReturnValue(of({
                body: {
                    filters: JSON.stringify({ name: true, locationType: true })
                }
            })),
            saveUserFilters: jest.fn().mockReturnValue(of({
                body: {
                    filters: JSON.stringify({ name: true, locationType: true })
                }
            }))
        };

        mockLocationFormService = {
            closeSelectableFields: jest.fn()
        };

        mockAlertService = {
            error: jest.fn(),
            success: jest.fn(),
            get: jest.fn(() => [])
        };

        mockAccountService = {
            identity: jest.fn().mockResolvedValue(mockUser)
        };

        mockRouter = {
            url: '/locations'
        };

        mockChangeDetectorRef = {
            detectChanges: jest.fn()
        };

        dialog = { open: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [TableModule, LocationManagementOverviewTableComponent],
            providers: [
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationManagementOverviewService, useValue: mockLocationManagementOverviewService },
                { provide: LocationManagementOverviewDataService, useValue: mockLocationManagementOverviewDataService },
                { provide: LocationManagementPermissionsService, useValue: mockLocationManagementPermissionsService },
                { provide: OverviewPageSessionStorageService, useValue: mockOverviewPageSessionStorageService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: LocationFormService, useValue: mockLocationFormService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: Router, useValue: mockRouter },
                { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
                SelectionService,
                { provide: MatDialog, useValue: dialog }
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementOverviewTableComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should initialize component correctly', () => {
            jest.spyOn(component as any, 'listenToSearchChanges');
            jest.spyOn(component as any, 'listenToKpiSelection');
            jest.spyOn(component as any, 'getUserIdentity');

            component.ngOnInit();

            expect(component['listenToSearchChanges']).toHaveBeenCalled();
            expect(component['listenToKpiSelection']).toHaveBeenCalled();
            expect(component['getUserIdentity']).toHaveBeenCalled();
            expect(component.filters).toBeInstanceOf(LocationOverviewFilters);
        });
    });

    describe('closeDropdowns', () => {
        it('should close dropdowns on window scroll', () => {
            const event = { target: document.createElement('div') };

            component['closeDropdowns'](event);

            expect(mockLocationFormService.closeSelectableFields).toHaveBeenCalledWith(component.multiselectFilters, event);
        });
    });

    describe('getUserIdentity', () => {
        it('should get user identity and call getUserFilters', () => {
            jest.spyOn(component as any, 'getUserFilters');

            component['getUserIdentity']();

            expect(mockAccountService.identity).toHaveBeenCalled();
        });
    });

    describe('getUserFilters', () => {
        it('should get user filters and set grid scrollable columns', () => {
            jest.spyOn(component as any, 'setGridScrollableColumns');

            component['getUserFilters']();

            expect(mockUserFiltersService.getUserFilters).toHaveBeenCalledWith({
                login: undefined,
                screenName: component.screenName
            });
        });
    });

    describe('saveUserFilters', () => {
        it('should save user filters successfully', () => {
            const event = [
                { field: 'name', isVisible: true },
                { field: 'locationType', isVisible: false }
            ];

            jest.spyOn(component as any, 'setGridScrollableColumns');
            jest.spyOn(component as any, 'mapMultiselectFilters');
            jest.spyOn(component as any, 'displaySuccessViaAlert');

            component.saveUserFilters(event);

            expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
        });
    });

    describe('setGridScrollableColumns', () => {
        it('should set grid scrollable columns correctly', () => {
            component.userFilters = mockUserFilters;
            component.allCols = [];

            component.setGridScrollableColumns();

            expect(component.isScrollable).toBeDefined();
            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('isHiddenByRole', () => {
        it('should return false when column has no hiddenFor property', () => {
            const col = { field: 'name' } as IGridColumn;

            const result = component['isHiddenByRole'](col);

            expect(result).toBe(false);
        });

        it('should return true when column is hidden for user role', () => {
            const col = { field: 'name', hiddenFor: ['GUEST'] } as IGridColumn;
            (mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({ value: 'GUEST' });

            const result = component['isHiddenByRole'](col);

            expect(result).toBe(true);
        });
    });

    describe('displayErrorViaAlert', () => {
        it('should display error alert', () => {
            component.displayErrorViaAlert();

            expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not pe updated!');
        });
    });

    describe('displaySuccessViaAlert', () => {
        it('should display success alert', () => {
            component.displaySuccessViaAlert();

            expect(mockAlertService.success).toHaveBeenCalledWith('Filters have been successfully saved');
        });
    });

    describe('ngAfterViewChecked', () => {
        it('should detect changes', () => {
            component.ngAfterViewChecked();

            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('ngAfterContentChecked', () => {
        it('should detect changes', () => {
            component.ngAfterContentChecked();

            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('lazyLoad', () => {
        it('should handle lazy load event', () => {
            const event = { rows: 10, first: 0 } as LazyLoadEvent;
            jest.spyOn(component as any, 'checkSessionStorage');
            jest.spyOn(component as any, 'populateLocationsTable');

            component.lazyLoad(event);

            expect(component.lazyLoadEvent).toBe(event);
            expect(component['checkSessionStorage']).toHaveBeenCalled();
            expect(component['populateLocationsTable']).toHaveBeenCalled();
        });
    });

    describe('listenToSearchChanges', () => {
        it('should listen to search changes', () => {
            component.requestParams = { preventDeletingFilters: true };
            jest.spyOn(component as any, 'clearFilters');

            component.listenToSearchChanges();

            expect(component['clearFilters']).not.toHaveBeenCalled();
        });
    });

    describe('listenToKpiSelection', () => {
        it('should handle kpi selection with table params', () => {
            const tableParams = ['SUBMITTED', 'DRAFT'];
            (mockLocationManagementOverviewDataService.getCurrentKpiStatusList as jest.Mock).mockReturnValue(of(tableParams));

            jest.spyOn(component as any, 'clearFilters');

            component.listenToKpiSelection();

            expect(component.kpiStatusList).toEqual(tableParams);
            expect(component.warnings).toBe(false);
        });

        it('should handle kpi selection with warnings', () => {
            const tableParams = [WARNINGS_KPI_FILTER];
            (mockLocationManagementOverviewDataService.getCurrentKpiStatusList as jest.Mock).mockReturnValue(of(tableParams));

            jest.spyOn(component as any, 'clearFilters');

            component.listenToKpiSelection();

            expect(component.warnings).toBe(true);
            expect(component.kpiStatusList).toEqual([]);
        });
    });

    describe('getRequestParams', () => {
        it('should get request params with event', () => {
            const event = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 } as LazyLoadEvent;
            component.lazyLoadEvent = event;
            component.currentSearch = 'test';
            component.kpiStatusList = ['SUBMITTED'];

            const result = component.getRequestParams(event);

            expect(result).toBeDefined();
            expect(mockHelperService.sort).toHaveBeenCalled();
        });

        it('should get request params without event', () => {
            component.lazyLoadEvent = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 };
            component.currentSearch = 'test';

            const result = component.getRequestParams();

            expect(result).toBeDefined();
            expect(mockHelperService.sort).toHaveBeenCalled();
        });
    });

    describe('getFilterParams', () => {
        it('should return early when filters are empty', () => {
            component.filters = new LocationOverviewFilters();
            component.allCols = [];

            const params = {};
            component['getFilterParams'](params);

            expect(Object.keys(params).length).toBe(0);
        });

        it('should add text filter params', () => {
            component.filters = { name: 'test' } as any;
            component.allCols = [{ filterField: 'name', filterType: 'text' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['name']).toBe('test');
        });

        it('should add multiselect filter params', () => {
            component.filters = { locationType: [{ id: 1, name: 'Airport' }] } as any;
            component.allCols = [{ filterField: 'locationType', filterType: 'multiselect' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['locationTypes']).toEqual(['Airport']);
        });

        it('should add date range filter params', () => {
            const testDate = new Date('2023-01-01');
            component.filters = { lastModifiedDate: [testDate] } as any;
            component.allCols = [{ filterField: 'lastModifiedDate', filterType: 'dateRange' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['lastModifiedDate']).toBeDefined();
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should add object multiselect params', () => {
            component.filters = { cluster: [{ id: 1 }, { id: 2 }] } as any;
            const col = { filterField: 'cluster' } as IGridColumn;
            const params = {};

            (component as any).getParamsFromObjectMultiselect(col, params);

            expect(params['clusterIds']).toEqual([1, 2]);
        });

        it('should use code when id is not present', () => {
            component.filters = { cluster: [{ code: 'C1' }, { code: 'C2' }] } as any;
            const col = { filterField: 'cluster' } as IGridColumn;
            const params: any = {};

            (component as any).getParamsFromObjectMultiselect(col, params);

            expect(params['clusterIds']).toEqual(['C1', 'C2']);
        });

        it('should not set params when there are no ids', () => {
            component.filters = { cluster: [] } as any;
            const col = { filterField: 'cluster' } as IGridColumn;
            const params: any = {};

            (component as any).getParamsFromObjectMultiselect(col, params);

            expect(params.clusterIds).toBeUndefined();
        });

        it('should set completeStatus on filters', () => {
            component.filters = { completeStatus: [{id:1, name: 'Complete'}] } as any;
            const col = { filterField: 'completeStatus' } as IGridColumn;
            const params: any = {};

            (component as any).getParamsFromObjectMultiselect(col, params);

            expect(params.completeStatuses).toBeDefined();
        })

        it('should use label for location status filters restored from session storage', () => {
            component.filters = { locationStatus: [{ id: 0, label: 'Open' }] } as any;
            const col = { filterField: 'locationStatus' } as IGridColumn;
            const params: any = {};

            (component as any).getParamsFromObjectMultiselect(col, params);

            expect(params.locationStatuses).toEqual(['Open']);
        });
    });

    describe('hasEmptyFilters', () => {
        it('should return true for empty filters', () => {
            component.filters = new LocationOverviewFilters();

            const result = component['hasEmptyFilters']();

            expect(result).toBe(true);
        });

        it('should return false for non-empty filters', () => {
            component.filters = { name: 'test' } as any;

            const result = component['hasEmptyFilters']();

            expect(result).toBe(false);
        });
    });

    describe('performFilterSearch', () => {
        it('should perform filter search', () => {
            const event = { target: { value: 'test' } };
            const col = { filterField: 'name' } as IGridColumn;
            const filterType = 'text';

            component.performFilterSearch(event, col, filterType);

            expect(component.isSearchFilter).toBe(true);
        });
    });

    describe('emitTableData', () => {
        it('should emit table data', () => {
            component.kpiStatusList = ['SUBMITTED'];
            component.warnings = true;
            component.tableRows = [mockLocationData];

            jest.spyOn(component as any, 'getRequestParams').mockReturnValue({ sort: ['name,asc'] });
            jest.spyOn(component as any, 'getFilterParams');

            component.emitTableData();

            expect(mockLocationManagementOverviewDataService.setTableData).toHaveBeenCalled();
        });
    });

    describe('populateLocationsTable', () => {
        const createResponse = (count: number, page = 0) => new HttpResponse({
            body: {
                locations: {
                    content: Array.from({ length: count }, (_, index) => ({
                        ...mockLocationData,
                        locationId: index + 1
                    })),
                    totalElements: count,
                    size: 10,
                    number: page
                },
                dropdowns: { regions: [{ id: count, name: `Region ${count}` }] }
            }
        });

        it('should populate locations table', () => {
            component.requestParams = { size: 10, page: 0 };

            jest.spyOn(component as any, 'mapMultiselectFilters');
            jest.spyOn(component as any, 'emitTableData');

            component['populateLocationsTable']();

            expect(mockLocationManagementOverviewService.filterLocations).toHaveBeenCalled();
            expect(component['mapMultiselectFilters']).toHaveBeenCalled();
            expect(component['emitTableData']).toHaveBeenCalled();
        });

        it('should cancel cleared-filter results when a newer filter is applied', async () => {
            const filteredRequest = new Subject<ReturnType<typeof createResponse>>();
            const clearedRequest = new Subject<ReturnType<typeof createResponse>>();
            const latestRequest = new Subject<ReturnType<typeof createResponse>>();
            mockLocationManagementOverviewService.filterLocations = jest.fn()
                .mockReturnValueOnce(filteredRequest)
                .mockReturnValueOnce(clearedRequest)
                .mockReturnValueOnce(latestRequest);
            component.allCols = [{ filterType: 'text', filterField: 'name' }];
            component.filters = new LocationOverviewFilters();

            component.filters.name = 'first filter';
            component.lazyLoad({ rows: 10, first: 0 });
            filteredRequest.next(createResponse(1));
            filteredRequest.complete();

            component.filters.name = '';
            component.lazyLoad({ rows: 10, first: 0 });
            component.filters.name = 'latest filter';
            component.lazyLoad({ rows: 10, first: 0 });
            await Promise.resolve();

            expect(clearedRequest.observed).toBe(false);
            expect(latestRequest.observed).toBe(true);
            expect(component.loading$.value).toBe(true);
            expect(mockLocationManagementOverviewService.filterLocations).toHaveBeenLastCalledWith(
                expect.objectContaining({ name: 'latest filter', page: 0, size: 10 })
            );

            const latestResponse = createResponse(1);
            latestRequest.next(latestResponse);
            latestRequest.complete();
            clearedRequest.next(createResponse(10));
            clearedRequest.complete();

            expect(component.tableRows).toHaveLength(1);
            expect(component.tableRows[0].id).toBe(1);
            expect(component.totalRecords).toBe(1);
            expect(component.populationResponse).toBe(latestResponse);
            expect(component.regions).toEqual(latestResponse.body.dropdowns.regions);
            expect(component.loading$.value).toBe(false);
            expect(mockLocationManagementOverviewDataService.setTableData).toHaveBeenCalledTimes(2);
        });

        it.each([
            { action: 'sorting', event: { rows: 10, first: 0, sortField: 'name', sortOrder: 1 } },
            { action: 'pagination', event: { rows: 10, first: 10 } }
        ])('should cancel the previous request when $action changes', ({ event }) => {
            const previousRequest = new Subject<ReturnType<typeof createResponse>>();
            const latestRequest = new Subject<ReturnType<typeof createResponse>>();
            mockLocationManagementOverviewService.filterLocations = jest.fn()
                .mockReturnValueOnce(previousRequest)
                .mockReturnValueOnce(latestRequest);
            component.filters = new LocationOverviewFilters();

            component.lazyLoad({ rows: 10, first: 0 });
            component.lazyLoad(event);

            expect(previousRequest.observed).toBe(false);
            const page = event.first / event.rows;
            latestRequest.next(createResponse(1, page));
            latestRequest.complete();
            previousRequest.next(createResponse(10));

            expect(component.tableRows).toHaveLength(1);
            expect(component.first).toBe(page * 10);
            expect(component.firstRecord).toBe(page * 10 + 1);
            expect(component.lastRecord).toBe(page * 10 + 1);
        });

        it('should report an API failure and allow subsequent requests', async () => {
            mockLocationManagementOverviewService.filterLocations = jest.fn()
                .mockReturnValueOnce(throwError(() => new Error('Request failed')))
                .mockReturnValueOnce(of(createResponse(1)));

            component['populateLocationsTable']();
            await Promise.resolve();

            expect(mockAlertService.error).toHaveBeenCalledWith('Locations could not be loaded!');
            expect(component.loading$.value).toBe(false);

            component['populateLocationsTable']();
            await Promise.resolve();

            expect(component.tableRows).toHaveLength(1);
            expect(component.loading$.value).toBe(false);
        });

        it('should cancel an active request and ignore queued loading updates on destruction', async () => {
            const request = new Subject<ReturnType<typeof createResponse>>();
            mockLocationManagementOverviewService.filterLocations = jest.fn().mockReturnValue(request);
            component['populateLocationsTable']();

            fixture.destroy();
            await Promise.resolve();
            request.next(createResponse(10));

            expect(request.observed).toBe(false);
            expect(component.loading$.value).toBe(false);
            expect(component.tableRows).toEqual([]);
            expect(mockLocationManagementOverviewDataService.setTableData).not.toHaveBeenCalled();
        });
    });

    describe('mapMultiselectFilters', () => {
        it('should map multiselect filters', () => {
            const resp = { body: { dropdowns: {} } };

            jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue([]);
            jest.spyOn(component as any, 'mapObjectMultiselectFilters');

            component['mapMultiselectFilters'](resp);

            expect(component['getMultiselectValuesByColumnField']).toHaveBeenCalled();
            expect(component['mapObjectMultiselectFilters']).toHaveBeenCalled();
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should map object multiselect filters', () => {
            const column = {
                filterField: 'region',
                filterOptions: 'regions',
                labelComposition: ['name', 'code']
            } as IGridColumn;
            const responseValues = [{ id: 1, name: 'Region 1', code: 'R1' }];

            (component as any).mapObjectMultiselectFilters(column, responseValues);

            expect(component.regions).toEqual(responseValues);
        });

        it('should filter existing selected values that are not in response', () => {
            const column = {
                filterField: 'region',
                filterOptions: 'regions'
            } as IGridColumn;
            const responseValues: IDropdownResponse[] = [
                { id: 1, name: 'Region 1', code: 'R1' },
                { id: 3, name: 'Region 3', code: 'R3' }
            ];
            (component as any).filters = {
                region: [
                    { id: 1, name: 'Region 1', code: 'R1' },
                    { id: 2, name: 'Region 2', code: 'R2' }
                ]
            };

            (component as any).mapObjectMultiselectFilters(column, responseValues);

            expect((component as any).filters.region).toEqual([
                { id: 1, name: 'Region 1', code: 'R1' },
                { id: 2, name: 'Region 2', code: 'R2'}
            ]);
            expect(component.regions).toEqual(responseValues);
        });

        it('should replace restored label-based selections with matching options', () => {
            const column = {
                filterField: 'locationStatus',
                filterOptions: 'locationStatusOptions'
            } as IGridColumn;
            const responseValues: IDropdownResponse[] = [
                { id: 0, name: 'Planned' },
                { id: 1, name: 'Open' }
            ];
            (component as any).filters = { locationStatus: [{ id: 0, label: 'Open' }] };
            component.locationStatusOptions = undefined;

            (component as any).mapObjectMultiselectFilters(column, responseValues);

            expect((component as any).filters.locationStatus).toEqual([{ id: 1, name: 'Open' }]);
        });

        it('should replace restored id-based selections with matching options', () => {
            const column = {
                filterField: 'region',
                filterOptions: 'regions'
            } as IGridColumn;
            const responseValues: IDropdownResponse[] = [{ id: 1, name: 'Region 1', code: 'R1' }];
            (component as any).filters = { region: [{ id: 1 }] };
            component.regions = undefined;

            (component as any).mapObjectMultiselectFilters(column, responseValues);

            expect((component as any).filters.region).toEqual([{ id: 1, name: 'Region 1', code: 'R1' }]);
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return location type values', () => {
            const field = 'locationType';
            const resp = { body: { dropdowns: {} } };

            const result = (component as any).getMultiselectValuesByColumnField(field, resp);

            expect(result).toBeDefined();
        });

        it('should return request status values', () => {
            const field = 'requestStatus';
            const resp = { body: { dropdowns: {} } };
            component.kpiStatusList = ['SUBMITTED'];

            const result = (component as any).getMultiselectValuesByColumnField(field, resp);

            expect(result).toEqual([{ id: 0, name: 'SUBMITTED', code: undefined }]);
        });

        it('should return region dropdown values from response', () => {
            const field = 'region';
            const resp :ILocationDropdowns = {
                regions: [{ id: 1, name: 'Region 1', code: 'R1' }]
            };

            const result = (component as any).getMultiselectValuesByColumnField(field, resp);

            expect(result).toEqual([{ id: 1, name: 'Region 1', code: 'R1' }]);
        });

        it('should build request status dropdowns from constants when kpiStatusList is empty', () => {
            const field = 'requestStatus';
            const resp = { body: { dropdowns: {} } };
            component.kpiStatusList = [];

            const result = (component as any).getMultiselectValuesByColumnField(field, resp);

            expect(result.length).toBeGreaterThan(0);
            result.forEach(item => {
                expect(item.id).toBeDefined();
                expect(item.name).toBeDefined();
            });
        });

        it('should return empty array for unsupported field', () => {
            const field = 'unsupportedField';
            const resp = { body: { dropdowns: {} } };

            const result = (component as any).getMultiselectValuesByColumnField(field, resp);

            expect(result).toEqual([]);
        });
    });

    describe('buildDropdownResponsesFromArray', () => {
        it('should return empty array when values are falsy', () => {
            const result = (component as any).buildDropdownResponsesFromArray(null);

            expect(result).toEqual([]);
        });

        it('should map primitive values to IDropdownResponse', () => {
            const values = ['A', 'B'];

            const result = (component as any).buildDropdownResponsesFromArray(values);

            expect(result).toEqual([
                { id: 0, name: 'A' },
                { id: 1, name: 'B' }
            ]);
        });

        it('should map object values using id, name and code', () => {
            const values = [
                { id: 1, name: 'Name 1', code: 'C1' },
                { code: 'C2', label: 'Label 2' }
            ];

            const result = (component as any).buildDropdownResponsesFromArray(values);

            expect(result).toEqual([
                { id: 1, name: 'Name 1', code: 'C1' },
                { id: 'C2', name: 'Label 2', code: 'C2' }
            ]);
        });
    });

    describe('getDropdownsFromResponse', () => {
        it('should return dropdowns when present on response', () => {
            const dropdowns = { regions: [], countries: [] } as any;
            const resp = { body: { dropdowns } };

            const result = (component as any).getDropdownsFromResponse(resp);

            expect(result).toBe(dropdowns);
        });

        it('should return undefined when response does not contain dropdowns', () => {
            const resp = {};

            const result = (component as any).getDropdownsFromResponse(resp);

            expect(result).toBeUndefined();
        });
    });

    describe('rowTrackById', () => {
        it('should return location id for tracking', () => {
            const item = { locationId: 123 };

            const result = component.rowTrackById(0, item);

            expect(result).toBe(123);
        });
    });

    describe('clearFilters', () => {
        it('should clear filters', () => {
            component.filters = { name: 'test' } as any;
            component.locationsTable = { reset: jest.fn() } as any;
            component.multiselectFilters = [{}] as any;

            jest.spyOn(component as any, 'clearColumnFilters');

            component.clearFilters();

            expect(component.filters).toBeInstanceOf(LocationOverviewFilters);
            expect(component['clearColumnFilters']).toHaveBeenCalled();
        });
    });

    describe('clearColumnFilters', () => {
        it('should clear column filters', () => {
            const mockFilter = { value: ['test'] };
            component.multiselectFilters = [mockFilter] as any;

            component['clearColumnFilters']();

            expect(mockFilter.value).toEqual([]);
        });
    });

    describe('isEditDisabled', () => {
        it('should check if edit is disabled', () => {
            const location = { requestStatus: 'SUBMITTED' } as ILocationGeneralInfo;

            component.isEditDisabled(location);

            expect(mockLocationManagementPermissionsService.isEditDisabled).toHaveBeenCalledWith('SUBMITTED');
        });
    });

    describe('openCopyStoreDialog', () => {
        it('should open copy store dialog', () => {
            const openDialogSpy = jest.spyOn(dialog, 'open');

            component.openCopyStoreDialog(1);

            expect(openDialogSpy).toHaveBeenCalledWith(LocationManagementCopyStoreDialogComponent, { data: { locationId: 1 }, width: component.COPY_STORE_DIALOG_WIDTH, autoFocus: false, restoreFocus: false });
        });
    });

    describe('checkSessionStorage', () => {
        it('should check session storage when object exists', () => {
            (mockOverviewPageSessionStorageService.isObjectInSessionStorage as jest.Mock).mockReturnValue(true);

            jest.spyOn(component as any, 'readFromSessionStorage');
            jest.spyOn(component as any, 'updateKpiFromSessionStorage');
            jest.spyOn(component as any, 'updateFiltersFromSessionStorage');
            jest.spyOn(component as any, 'updateSortingFromSessionStorage');
            jest.spyOn(component as any, 'updatePaginatorFromSessionStorage');
            jest.spyOn(component as any, 'clearObjectFromSessionStorage');

            component.lazyLoadEvent = {};
            component.requestParams = {};
            component['checkSessionStorage']();

            expect(component['readFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateKpiFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateFiltersFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateSortingFromSessionStorage']).toHaveBeenCalled();
            expect(component['updatePaginatorFromSessionStorage']).toHaveBeenCalled();
            expect(component['clearObjectFromSessionStorage']).toHaveBeenCalled();
        });

        it('should not check session storage when object does not exist', () => {
            (mockOverviewPageSessionStorageService.isObjectInSessionStorage as jest.Mock).mockReturnValue(false);

            jest.spyOn(component as any, 'readFromSessionStorage');

            component['checkSessionStorage']();

            expect(component['readFromSessionStorage']).not.toHaveBeenCalled();
        });
    });

    describe('readFromSessionStorage', () => {
        it('should read from session storage', () => {
            const mockData = { size: 10, page: 0 };
            (mockOverviewPageSessionStorageService.readFromSessionStorage as jest.Mock).mockReturnValue(mockData);

            component['readFromSessionStorage']();

            expect(component.requestParams).toEqual(mockData);
        });
    });

    describe('writeToSessionStorage', () => {
        it('should write to session storage when navigating in locations module and page', () => {
            component.requestParams = { size: 10, page: 0 };
            (mockRouter as any).url = '/locations/new';

            component['writeToSessionStorage']();

            expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalledWith(component.requestParams);
        });

        it('should not write to session storage when not in locations module', () => {
            component.requestParams = { size: 10, page: 0 };
            (mockRouter as any).url = '/other-module';

            component['writeToSessionStorage']();

            expect(mockOverviewPageSessionStorageService.writeToSessionStorage).not.toHaveBeenCalled();
        });
    });

    describe('updateFiltersFromSessionStorage', () => {
        it('should update filters from session storage', () => {
            component.requestParams = { name: 'test' };

            component['updateFiltersFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updateFilters).not.toHaveBeenCalled();
        });
    });

    describe('updateSortingFromSessionStorage', () => {
        it('should update sorting from session storage', () => {
            component.locationsTable = {} as any;
            component.requestParams = { sort: ['name,asc'] };

            component.lazyLoadEvent = {};
            component['updateSortingFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
        });
    });

    describe('updatePaginatorFromSessionStorage', () => {
        it('should update paginator from session storage', () => {
            component.locationsTable = {} as any;
            component.requestParams = { size: 10, page: 0 };

            component['updatePaginatorFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
        });
    });

    describe('clearObjectFromSessionStorage', () => {
        it('should clear object from session storage', () => {
            component['clearObjectFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
        });
    });
});
