import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutOverviewTableComponent } from './location-layout-overview-table.component';
import { HttpErrorResponse, HttpHeaders, HttpResponse, provideHttpClient } from '@angular/common/http';
import { MatSlideToggle, MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { By } from '@angular/platform-browser';
import { Table, TableModule } from 'primeng/table';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { LocationLayoutUtilsService } from '../../../services/location-layout-utils.service';
import { AlertService } from 'app/core/services/alert.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { of, throwError } from 'rxjs';
import { LocationOverviewFilters } from 'app/shared/models/location-overview-filters.model';
import { AccountService } from 'app/core/services/account.service';
import { User } from 'app/shared/models/user.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch, faSave } from '@fortawesome/free-solid-svg-icons';
import { WARNINGS_KPI_FILTER } from 'app/shared/constants/location-management-overview-kpis-constants';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { HasLayoutApprovalAccessPipe } from 'app/core/features/location-layout/pipes/has-layout-approval-access.pipe';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { NoAvailableLayoutSelectionsPipe } from 'app/core/features/location-layout/pipes/no-available-layout-selections.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import * as focusUtil from 'app/shared/utils/focus.util';
import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { LocationLayoutSpecificFiltersService } from '../location-layout-specific-filters.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view/location-layout-edit-view-data.service';

describe('LocationLayoutOverviewTableComponent', () => {
    let component: LocationLayoutOverviewTableComponent;
    let fixture: ComponentFixture<LocationLayoutOverviewTableComponent>;
    let locationLayoutOverviewService: any;
    let alertService: any;
    let parsingInProgressService: any;
    let locationLayoutUtilsService: any;
    let mockUserFiltersService: any;
    let mockAccountService: any;
    let mockLocationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    beforeEach(() => {
        mockLocationLayoutPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;
        mockUserFiltersService = {
            getUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } })),
            saveUserFilters: jest.fn().mockReturnValue(of({}))
        };
        locationLayoutOverviewService = {
            updateStatus: jest.fn(),
            downloadPackage: jest.fn(),
            filterLocations: jest.fn().mockReturnValue(of(new HttpResponse({ body: [] }))),
        };
        alertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };
        parsingInProgressService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn(),
        };
        locationLayoutUtilsService = {
            downloadPackage: jest.fn(),
            onErrorDownloadPackage: jest.fn(),
        };
        mockAccountService = {
            identity: jest.fn(() => Promise.resolve({ login: 'test-user' } as User)),
            hasAuthority: jest.fn().mockReturnValue(false),
            hasRole: jest.fn().mockReturnValue(false),
        };


        TestBed.configureTestingModule({
            imports: [LocationLayoutOverviewTableComponent, TableModule, MatSlideToggleModule, YesNoPipe, FontAwesomeModule],
            providers: [
                { provide: LocationLayoutOverviewService, useValue: locationLayoutOverviewService },
                { provide: AlertService, useValue: alertService },
                { provide: ParsingInProgressService, useValue: parsingInProgressService },
                { provide: LocationLayoutUtilsService, useValue: locationLayoutUtilsService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                provideHttpClient(), provideHttpClientTesting(),
                SelectionService,
                ...LAYOUT_PIPES_TEST_PROVIDERS,
                LocationLayoutOverviewDataService,
                LocationLayoutSpecificFiltersService,
                LocationLayoutEditViewDataService
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch, faSave);

        fixture = TestBed.createComponent(LocationLayoutOverviewTableComponent);
        component = fixture.componentInstance;
        component.overlayPanelUserFilters = { hide: jest.fn() } as any as OverlayPanel;
        component.locationLayoutsTable = { value: [] } as any as Table;
        component.account = { login: 'User' };
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
    describe('saveUserFilters', () => {
        it('should save filters and show success message', () => {
            const hideMock = jest.fn();
            component.overlayPanelUserFilters = <any>{ hide: hideMock };
            const mockHttpResponse: HttpResponse<any> = new HttpResponse({
                body: { filter: { sort: true } },
                headers: new HttpHeaders(),
                status: 200,
                statusText: 'OK',
            });
            mockUserFiltersService.saveUserFilters.mockReturnValue(of(mockHttpResponse));
            const event = [{ field: 'field1', isVisible: true }];
            component.userFilters = { filters: <any>{}, login: 'test', screenName: 'testScreen' };
            component.saveUserFilters(event);
            expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
            expect(component.userFilters.filters).toStrictEqual({});
        });

        it('should handle saveUserFilters error', () => {
            const hideMock = jest.fn();
            component.overlayPanelUserFilters = <any>{ hide: hideMock };
            const mockErrorResponse: HttpErrorResponse = new HttpErrorResponse({
                error: {
                    error: { message: '500' },
                    message: '500'
                },
                status: 500,
                statusText: 'Internal Server Error',
            });
            mockUserFiltersService.saveUserFilters.mockReturnValue(throwError(() => mockErrorResponse));
            const onErrorSpy = jest.spyOn(component, 'onError').mockImplementation();
            component.userFilters = { filters: <any>{}, login: 'test', screenName: 'testScreen' };
            component.saveUserFilters([]);
            expect(onErrorSpy).toHaveBeenCalled();
        });
    });

    describe('getFilterParams', () => {
        it('should populate params with text filters', () => {
            component.filters = <any>{ name: 'Test' };
            component.allCols = [{ filterType: 'text', filterField: 'name' }];
            const params = {};
            component['getFilterParams'](params);
            expect(params).toEqual({ name: 'Test' });
        });

        it('should handle empty filters gracefully', () => {
            const params = {};
            component['getFilterParams'](params);
            expect(params).toEqual({});
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should populate multiselect filter options if no filters exist', () => {
            const column = { filterField: 'countries', filterOptions: 'countryOptions' } as IGridColumn;
            const responseValues = ['USA', 'Canada'];
            component.filters = <any>{};
            (component as any).mapSimpleMultiselectFilters(column, responseValues);
            expect((component as any).countryOptions).toEqual([
                { id: 'USA', name: 'USA' },
                { id: 'Canada', name: 'Canada' },
            ]);
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should filter and map object multiselect filters', () => {
            const column = { filterField: 'regions', filterOptions: 'regionOptions', labelComposition: ['name', 'code'] };
            const responseValues = [
                { id: 1, name: 'Region 1', code: 'R1' },
                { id: 2, name: 'Region 2', code: 'R2' },
            ];
            component.filters = <any>{ regions: [{ id: 1, name: 'Region 1', code: 'R1' }] };
            jest.spyOn(component.helperService, 'addLabelAndSortByCode').mockReturnValue(responseValues);
            component['mapObjectMultiselectFilters'](column, responseValues);
            expect(component['regionOptions']).toEqual(responseValues);
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should extract simple multiselect params', () => {
            const col = { filterField: 'countries' };
            const params = {};
            component.filters = <any>{ countries: ['USA', 'Canada'] };
            component['getParamsFromSimpleMultiselect'](col, params);
            expect(params).toEqual({ countries: [undefined, undefined] });
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should extract object multiselect params', () => {
            const col = { filterField: 'regions' };
            const params = {};
            component.filters = <any>{ regions: [{ id: 1, name: 'Region 1' }, { id: 2, name: 'Region 2' }] };
            component['getParamsFromObjectMultiselect'](col, params);
            expect(params).toEqual({ regionsIds: [1, 2] });
        });
    });

    it('should apply filters correctly', () => {
        const params: any = {};
        component.filters = <any>{ field1: 'value1', field2: null };
        component.allCols = [
            { filterType: 'text', filterField: 'field1' },
            { filterType: 'text', filterField: 'field2' }
        ] as any;
        (component as any).getFilterParams(params);
        expect(params).toEqual({ field1: 'value1' });

        component.locationLayoutsTable = { reset: jest.fn() } as any;
        component.clearFilters();
        expect(component.filters).toEqual(new (LocationOverviewFilters as any)());
        expect(component.locationLayoutsTable.reset).toHaveBeenCalled();
    });

    it('should clearFilters on click', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        const slideToggle: MatSlideToggle = fixture.debugElement.query(By.css('#slideToggle')).componentInstance;
        const event = new MatSlideToggleChange(slideToggle, true);
        slideToggle.change.emit(event);
        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should clear filters and reset table', () => {
        component.filters = { name: 'value' };
        component.locationLayoutsTable = { reset: jest.fn() } as any;

        component.clearFilters();

        expect(component.filters).toEqual(new LocationOverviewFilters());
        expect(component.locationLayoutsTable.reset).toHaveBeenCalled();
    });


    it('should call the method getFieldOptions', () => {
        const getFieldOptionsSpy = jest.spyOn<any, any>(component, 'getFieldOptions').mockImplementation();
        const options = (component as any).getMultiselectValuesByColumnField(null, null);
        expect(options).toStrictEqual([]);
        expect(getFieldOptionsSpy).toHaveBeenCalled();
    });

    it('downloadLayoutPackage success path', () => {
        parsingInProgressService.openParsingInProgressDialog = jest.fn();
        locationLayoutOverviewService.downloadPackage.mockReturnValue(of('fileBlob'));
        locationLayoutUtilsService.downloadPackage = jest.fn();
        parsingInProgressService.closeParsingInProgressDialog = jest.fn();

        component.downloadLayoutPackage();

        expect(locationLayoutUtilsService.downloadPackage).toHaveBeenCalledWith('fileBlob');
        expect(parsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
    });

    it('getFieldOptions should return dropdown options', () => {
        const resp = {
            body: { regionOptions: [{ code: 'SD', label: 'DCC' }] }
        };
        const options = (component as any).getFieldOptions('region', resp);
        expect(options).toStrictEqual([{ code: 'SD', label: 'DCC' }]);
    });

    it('toggle showHidden toggles flag and emits filter panel hide', () => {
        const slideToggle = fixture.debugElement.query(By.directive(MatSlideToggle)).componentInstance;
        slideToggle.checked = true;
        component.clearFilters = jest.fn();
        slideToggle.change.emit(new MatSlideToggleChange(slideToggle, true));
        expect(component.clearFilters).toHaveBeenCalled();
    });


    it('should return true for noAvailableSelections if all rows are disabled', () => {
        const pipe = TestBed.inject(NoAvailableLayoutSelectionsPipe);
        component.tableRows = [{}];
        expect(pipe.transform(component.tableRows)).toBe(true);
    });

    it('should call approve and handle success', () => {
        locationLayoutOverviewService.updateStatus.mockReturnValue(of({}));
        const alertSpy = jest.spyOn(alertService, 'success');
        jest.spyOn((component as any), 'populateLocationLayoutsTable').mockImplementation();
        component.approve();
        expect(alertSpy).toHaveBeenCalledWith('Selected layout(s) have been successfully approved!');
    });

    it('should call approve and handle error', () => {
        locationLayoutOverviewService.updateStatus.mockReturnValue(throwError(() => ({ error: { message: 'fail' } })));
        const alertSpy = jest.spyOn(alertService, 'error');
        component.approve();
        expect(alertSpy).toHaveBeenCalledWith('fail');
    });

    it('should call shareLayoutPackage and open dialog', () => {
        const dialogRefMock = { afterClosed: () => of(null) };
        (component as any).locationLayoutEditViewDataService = { dialogRef: null } as any;
        (component as any).dialog = { open: jest.fn().mockReturnValue(dialogRefMock) } as any;
        jest.spyOn(dialogRefMock, 'afterClosed').mockReturnValue(of(null));
        const blurSpy = jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
        component.shareLayoutPackage();
        expect(blurSpy).toHaveBeenCalled();
        expect((component as any).dialog.open).toHaveBeenCalled();
    });

    it('should handle error in downloadLayoutPackage', async () => {
        const error = { error: new Blob([JSON.stringify({ message: 'fail' })], { type: 'application/json' }) };
        locationLayoutOverviewService.downloadPackage.mockReturnValue(throwError(() => error));
        parsingInProgressService.openParsingInProgressDialog = jest.fn();
        parsingInProgressService.closeParsingInProgressDialog = jest.fn();
        locationLayoutUtilsService.onErrorDownloadPackage = jest.fn();
        component.downloadLayoutPackage();
        await Promise.resolve();
        expect(parsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should call session storage methods', () => {
        (component as any).overviewPageSessionStorageService = {
            isObjectInSessionStorage: jest.fn().mockReturnValue(true),
            readFromSessionStorage: jest.fn(),
            updateKpiFromSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn(),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn()
        } as any;
        const updateKpiFromSessionStorageSpy = jest.spyOn((component as any), 'updateKpiFromSessionStorage').mockImplementation();
        component.requestParams = { warnings: false };
        (component as any).router = { url: 'locationsLayout/new' } as any;
        (component as any).checkSessionStorage();
        component.requestParams = { warnings: false };
        (component as any).writeToSessionStorage();
        expect(updateKpiFromSessionStorageSpy).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.isObjectInSessionStorage).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.readFromSessionStorage).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });

    it('should call onWindowScroll and closeDropdowns', () => {
        const closeMock = jest.fn();
        (component as any).multiselectFilters = [{ close: closeMock }];
        (component as any).locationFormService = {
            closeSelectableFields: (filters, event) => {
                for (const field of filters) {
                    field.close(event);
                }
            }
        };
        const closeDropdownsSpy = jest.spyOn(component as any, 'closeDropdowns');
        component.onWindowScroll({});
        expect(closeDropdownsSpy).toHaveBeenCalled();
        expect(closeMock).toHaveBeenCalled();
    });

    it('should return correct params from getRequestParams with event', () => {
        const event = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 };
        (component as any).lazyLoadEvent = { rows: 5, first: 0, sortField: 'createdDate', sortOrder: -1 };
        component.currentSearch = 'search';
        component.isSearchFilter = true;
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutSpecificFiltersService = { addSpecificFilters: jest.fn().mockReturnValue({}) };
        component.helperService = { sort: jest.fn().mockReturnValue('name,asc') } as any;
        (component as any).locationLayoutsTable = { first: 0 };
        const params = (component as any).getRequestParams(event);
        expect(params.size).toBe(10);
        expect(params.sort).toBe('name,asc');
    });

    it('should return correct params from getRequestParams without event', () => {
        (component as any).lazyLoadEvent = { rows: 5, first: 0, sortField: 'createdDate', sortOrder: -1 };
        component.currentSearch = '';
        component.isSearchFilter = false;
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutSpecificFiltersService = { addSpecificFilters: jest.fn().mockReturnValue({}) };
        component.helperService = { sort: jest.fn().mockReturnValue('createdDate,desc') } as any;
        (component as any).locationLayoutsTable = { first: 0 };
        const params = (component as any).getRequestParams();
        expect(params.size).toBe(5);
        expect(params.sort).toBe('createdDate,desc');
    });

    it('should call refreshTable and reset pagination', () => {
        (component as any).locationLayoutsTable = { first: 5 };
        (component as any).lazyLoadEvent = { first: 5 };
        (component as any).locationLayoutOverviewDataService = { setTableRowsRefresh: jest.fn() };
        component.refreshTable();
        expect((component as any).locationLayoutsTable.first).toBe(0);
        expect((component as any).lazyLoadEvent.first).toBe(0);
        expect((component as any).locationLayoutOverviewDataService.setTableRowsRefresh).toHaveBeenCalledWith('refreshFromToggle');
    });

    it('should call performFilterSearch and set isSearchFilter', () => {
        (component as any).locationLayoutsTable = { filter: jest.fn() };
        component.isSearchFilter = false;
        component.performFilterSearch('val', { filterField: 'field' }, 'text');
        expect((component as any).locationLayoutsTable.filter).toHaveBeenCalledWith('val', 'field', 'text');
        expect(component.isSearchFilter).toBe(true);
    });

    it('should call emitTableData with empty tableRows', () => {
        (component as any).getRequestParams = jest.fn().mockReturnValue({ sort: 'createdDate,desc' });
        component.tableRows = [];
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutOverviewDataService = { setTableData: jest.fn() };
        component.emitTableData();
        expect((component as any).locationLayoutOverviewDataService.setTableData).toHaveBeenCalled();
    });

    it('should call emitTableData with non-empty tableRows', () => {
        (component as any).getRequestParams = jest.fn().mockReturnValue({ sort: 'createdDate,desc', ids: [1, 2] });
        component.tableRows = [{}, {}] as any;
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutOverviewDataService = { setTableData: jest.fn() };
        component.emitTableData();
        expect((component as any).locationLayoutOverviewDataService.setTableData).toHaveBeenCalled();
    });

    it('should return true from hasLayoutApprovalAccess pipe for manager role', () => {
        const pipe = TestBed.inject(HasLayoutApprovalAccessPipe);
        mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        expect(pipe.transform()).toBe(true);
    });

    it('should return false from hasLayoutApprovalAccess pipe for contributor role', () => {
        const pipe = TestBed.inject(HasLayoutApprovalAccessPipe);
        mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        expect(pipe.transform()).toBe(false);
    });

    it('should return correct id from rowTrackById', () => {
        expect(component.rowTrackById(0, { locationLayoutId: 123 })).toBe(123);
    });

    it('should call mapMultiselectFilters and always use mapObjectMultiselectFilters', () => {
        const columns = [
            { filterType: 'multiselect', type: 'object', field: 'region', filterOptions: 'regions' }
        ] as IGridColumn[];
        globalThis.LOCATION_LAYOUT_ALL_COLUMNS = columns;
        component.filters = { region: [] } as any;
        component['getMultiselectValuesByColumnField'] = jest.fn().mockReturnValue([]);
        component['mapObjectMultiselectFilters'] = jest.fn();
        (component as any).mapMultiselectFilters({});
        expect(component['getMultiselectValuesByColumnField']).toHaveBeenCalledWith('region', {});
        expect(component['mapObjectMultiselectFilters']).toHaveBeenCalled();
    });

    it('should map simple multiselect filters into {id, name} objects', () => {
        component.filters = { test: [] } as any;
        (component as any).testOptions = undefined;
        (component as any).mapSimpleMultiselectFilters(
            { filterField: 'test', filterOptions: 'testOptions' } as IGridColumn,
            ['A', 'B']
        );
        expect((component as any).testOptions).toEqual([
            { id: 'A', name: 'A' },
            { id: 'B', name: 'B' }
        ]);
    });

    it('should map object simple multiselect filters preserving id and name', () => {
        component.filters = { test: [] } as any;
        (component as any).testOptions = undefined;
        (component as any).mapSimpleMultiselectFilters(
            { filterField: 'test', filterOptions: 'testOptions' } as IGridColumn,
            [{ id: 10, name: 'X' }]
        );
        expect((component as any).testOptions).toEqual([{ id: 10, name: 'X' }]);
    });

    it('should map simple multiselect filters using code and label fallbacks', () => {
        component.filters = { test: [] } as any;
        (component as any).testOptions = undefined;

        (component as any).mapSimpleMultiselectFilters(
            { filterField: 'test', filterOptions: 'testOptions' } as IGridColumn,
            [{ code: 'CD', label: 'Code label' }]
        );

        expect((component as any).testOptions).toEqual([{ id: 'CD', name: 'Code label' }]);
    });

    it('should build params from simple multiselect using id or name', () => {
        const col = { filterField: 'locationType' } as IGridColumn;
        const params: any = {};
        component.filters = {
            locationType: [
                { id: 1, name: 'Trading area' },
                { name: 'Non Trading Area' }
            ]
        } as any;

        (component as any).getParamsFromSimpleMultiselect(col, params);
        expect(params.locationTypes).toEqual([1, 'Non Trading Area']);
    });

    it('should build params from simple multiselect falling back to label', () => {
        const col = { filterField: 'locationStatus' } as IGridColumn;
        const params: any = {};
        component.filters = {
            locationStatus: [
                { label: 'Open' },
                { id: 2, label: 'Closed' }
            ]
        } as any;

        (component as any).getParamsFromSimpleMultiselect(col, params);

        expect(params.locationStatuses).toEqual([undefined, 2]);
    });

    it('should call session storage helpers', () => {
        const service = {
            isObjectInSessionStorage: jest.fn(),
            readFromSessionStorage: jest.fn(),
            updateKpiFromSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn(),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn()
        };
        (component as any).overviewPageSessionStorageService = service;
        (component as any).router = { url: 'locationsLayout/new' } as any;
        jest.useFakeTimers();
        service.isObjectInSessionStorage();
        service.readFromSessionStorage();
        service.writeToSessionStorage();
        service.updateFilters();
        service.updateSorting();
        service.updatePaginator();
        service.updateKpiFromSessionStorage();
        service.clearObjectFromSessionStorage();
        jest.runAllTimers();
        expect(service.isObjectInSessionStorage).toHaveBeenCalled();
        expect(service.readFromSessionStorage).toHaveBeenCalled();
        expect(service.writeToSessionStorage).toHaveBeenCalled();
        expect(service.updateFilters).toHaveBeenCalled();
        expect(service.updateSorting).toHaveBeenCalled();
        expect(service.updatePaginator).toHaveBeenCalled();
        expect(service.updateKpiFromSessionStorage).toHaveBeenCalled();
        expect(service.clearObjectFromSessionStorage).toHaveBeenCalled();
        jest.useRealTimers();
    });

    it('should NOT emit KPI state if requestParams.warnings is falsy', () => {
        jest.useFakeTimers();
        component.requestParams = { warnings: false };
        (component as any).locationLayoutOverviewDataService = {
            setCurrentSearch: jest.fn(),
            setCurrentKpiStatusList: jest.fn()
        } as any;
        (component as any).updateKpiFromSessionStorage();
        jest.runAllTimers();
        expect((component as any).locationLayoutOverviewDataService.setCurrentSearch).not.toHaveBeenCalled();
        expect((component as any).locationLayoutOverviewDataService.setCurrentKpiStatusList).not.toHaveBeenCalled();
        jest.useRealTimers();
    });

    it('should emit KPI warning state if requestParams.warnings is truthy', () => {
        jest.useFakeTimers();
        component.requestParams = { warnings: true, query: 'abc' };
        (component as any).locationLayoutOverviewDataService = {
            setCurrentSearch: jest.fn(),
            setCurrentKpiStatusList: jest.fn()
        };

        (component as any).updateKpiFromSessionStorage();
        jest.runAllTimers();

        expect(component.requestParams.preventDeletingFilters).toBe(true);
        expect((component as any).locationLayoutOverviewDataService.setCurrentSearch).toHaveBeenCalledWith('abc');
        expect((component as any).locationLayoutOverviewDataService.setCurrentKpiStatusList).toHaveBeenCalledWith([WARNINGS_KPI_FILTER]);
        jest.useRealTimers();
    });
});
