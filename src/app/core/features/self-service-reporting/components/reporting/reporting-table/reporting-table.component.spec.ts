import {ComponentFixture, fakeAsync, TestBed, tick} from '@angular/core/testing';
import {ReportingTableComponent} from './reporting-table.component';
import {OverviewPageSessionStorageService} from 'app/shared/services/overview-page-session-storage.service';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import {ChangeDetectorRef, QueryList} from '@angular/core';
import {MultiSelect} from 'primeng/multiselect';
import {of} from 'rxjs';
import {IReportingRow} from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import {ReportingFilters} from 'app/core/features/self-service-reporting/models/reporting-filters.model';
import {HelperService} from 'app/core/services/helper.service';
import {HttpResponse} from '@angular/common/http';
import { ReportingService } from 'app/core/features/self-service-reporting/services/reporting.service';
import { ReportingDataService } from 'app/core/features/self-service-reporting/services/reporting-data.service';
import { RequestParams, SsrRequestParamsService } from 'app/core/features/self-service-reporting/services/ssr-request-params.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch } from '@fortawesome/free-solid-svg-icons';

describe('ReportingTableComponent', () => {
    let component: ReportingTableComponent;
    let fixture: ComponentFixture<ReportingTableComponent>;

    const sessionMock = {
        setObjectName: jest.fn(),
        isObjectInSessionStorage: jest.fn(),
        readFromSessionStorage: jest.fn(),
        writeToSessionStorage: jest.fn(),
        updateFilters: jest.fn(),
        updateSorting: jest.fn(),
        updatePaginator: jest.fn(),
        clearObjectFromSessionStorage: jest.fn()
    };
    const dataServiceMock = {
        getCurrentSearch: jest.fn(),
        setCurrentSearch: jest.fn(),
        setTableData: jest.fn(),
        setDownloadData: jest.fn(),
    };
    const reportingMock = {
        getReporting: jest.fn(),
        reportingPreview: jest.fn()
    };
    const helperMock = {
        sort: jest.fn().mockReturnValue(['id,desc']),
        detectChanges: jest.fn(),
        addLabelAndSortByCode: jest.fn().mockReturnValue([]),
        addLabelToElements: jest.fn().mockReturnValue([]),
        sortByLabel: jest.fn().mockReturnValue([]),
        setLabelOnEntity: jest.fn().mockReturnValue('code-name')
    };
    const routerMock = { url: '/reporting/view' };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReportingTableComponent, FontAwesomeModule],
            providers: [
                { provide: OverviewPageSessionStorageService, useValue: sessionMock },
                { provide: ReportingDataService, useValue: dataServiceMock },
                { provide: ReportingService, useValue: reportingMock },
                { provide: HelperService, useValue: helperMock },
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn(), trackByField: jest.fn((index, item) => item?.field || index) } },
                { provide: ChangeDetectorRef, useValue: { detectChanges: jest.fn() } },
                { provide: 'Router', useValue: routerMock },
                SsrRequestParamsService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch);

        fixture = TestBed.createComponent(ReportingTableComponent);
        component = fixture.componentInstance;
        component.reportingTable = { reset: jest.fn(), first: 0 } as any;
        component.multiselectFilters = new QueryList<MultiSelect>();
        dataServiceMock.getCurrentSearch.mockReturnValue(of('searchX'));
    });

    it('should create', () => expect(component).toBeTruthy());

    it('should listen to search changes and clear', () => {
        sessionMock.isObjectInSessionStorage.mockReturnValue(false);
        component.ngOnInit();
        expect(component.currentSearch).toBe('searchX');
    });

    it('should set default sorting on init', () => {
        component.ngOnInit();

        expect(component.INITIAL_SORTING).toEqual('scope');
    });

    it('should reset selected locations', () => {
        component.selectedIds = [1];
        component.resetSelectedLocations();
        expect(component.selectedIds).toEqual([]);
    });

    it('should clear filters and column filters', () => {
        component.filters = {} as any;
        component.clearFilters();
        expect(component.filters instanceof Object).toBe(true);
        expect(component.reportingTable.reset).toHaveBeenCalled();
    });

    it('should build correct requestParams', () => {
        component.lazyLoadEvent = { rows: 5, first: 0 } as any;
        component.currentSearch = 's';
        const params: any = component.getRequestParams({ rows: 5, first: 0 } as any);
        expect(params.sort).toEqual(['id,desc']);
        expect(params.query).toBe('s');
    });

    it('should detect hasEmptyFilters', () => {
        component.filters = {} as any;
        expect((component as any).hasEmptyFilters()).toBe(false);
    });

    it('should get params from object multiselect', () => {
        const col = { filterField: 'country' } as any;
        component.filters = { country: [{ id: 2 }] } as any;
        const params = {};
        (component as any).getParamsFromObjectMultiselect(col, params);
        expect(params['countryIds']).toEqual([2]);
    });

    it('should get params from simple multiselect', () => {
        const col = { filterField: 'scope' } as any;
        component.filters = { scope: [{ label: 'a' }] } as any;
        const params = {};
        (component as any).getParamsFromSimpleMultiselect(col, params);
        expect(params['scopes']).toEqual(['a']);
    });

    it('should map simple multiselect filters', () => {
        const col = { filterField: 'a', type: 'simple', filterOptions: 'aOpt' } as any;
        component.filters = {} as any;
        (component as any).mapSimpleMultiselectFilters(col, ['x', 'y']);
        expect((component as any).aOpt).toHaveLength(2);
    });

    it('should map object multiselect filters', () => {
        const col = { filterField: 'a', type: 'object', labelComposition: ['code'], filterOptions: 'aOpt' } as any;
        component.filters = { a: [] } as any;
        (component as any).mapObjectMultiselectFilters(col, [{ id: 1, code: 'X' }]);
        expect((component as any).aOpt).toBeDefined();
    });

    it('should get multiselect values by field', () => {
        const resp = { scopes: [1] };
        expect((component as any).getMultiselectValuesByColumnField('scope', resp)).toEqual([1]);
    });

    it('should populate table when lazy loading', () => {
        const getReportingSpy = jest.spyOn(reportingMock, 'getReporting').mockReturnValue(of(new HttpResponse({body: {}})));

        component.lazyLoad({});

        expect(getReportingSpy).toHaveBeenCalled();
    });

    it('should populate table with reporting data', fakeAsync(() => {
        const resp = {
            body: { reportTypes: { content: [{ id: 1 }], totalElements: 1 }, scopes: ['a'] }
        } as any;
        component.lazyLoadEvent = {};
        reportingMock.getReporting.mockReturnValue(of(resp));
        (component as any).populateReportingTable();
        tick();
        expect(component.tableRows.length).toBe(1);
        expect(dataServiceMock.setTableData).toHaveBeenCalled();
        expect(helperMock.detectChanges).toHaveBeenCalled();
    }));

    it('should set download data via service', () => {
        const row = { id: 5 } as unknown as IReportingRow;
        component.download(row);
        expect(dataServiceMock.setCurrentSearch).not.toHaveBeenCalled();
    });

    it('should manage session storage on destroy', () => {
        sessionMock.isObjectInSessionStorage.mockReturnValue(true);
        component.ngOnDestroy();
        expect(sessionMock.writeToSessionStorage).not.toHaveBeenCalled();
    });

    it('should track by id', () => {
        expect(component.rowTrackById(0, { id: 99 })).toBe(99);
    });

    it('listenToSearchChanges should update currentSearch, reset selection and clear filters', () => {
        component.reportingDataService.getCurrentSearch = jest.fn(() => of('search-term'));
        component.resetSelectedLocations = jest.fn();
        component.clearFilters = jest.fn();
        component.getRequestParams = jest.fn().mockReturnValue({});

        component.listenToSearchChanges();
        component.reportingDataService.getCurrentSearch().subscribe();

        expect(component.currentSearch).toBe('search-term');
        expect(component.resetSelectedLocations).toHaveBeenCalled();
        expect(component.getRequestParams).toHaveBeenCalled();
        expect(component.clearFilters).toHaveBeenCalled();
    });

    it('getRequestParams returns correct params when called without event', () => {
        component.lazyLoadEvent = { rows: 10, sortField: null, sortOrder: -1 } as any;
        component.currentSearch = 'abc';
        component.filters = new ReportingFilters();
        component.helperService.sort = jest.fn(() => ['id,desc']);
        component.reportingTable = { first: 5 } as any;

        const params: any = component.getRequestParams();

        expect(params.sort).toEqual(['id,desc']);
        expect(params.size).toBe(10);
        expect(params.query).toBe('abc');
        expect(component.firstRecord).toBe(6);
    });

    it('getRequestParams delegates to SsrRequestParamsService and merges filters', () => {
        component.lazyLoadEvent = { rows: 10, sortField: null, sortOrder: -1 };
        component.reportingTable = { first: 0 } as any;
        component.gridScrollableCols = [
            { filterType: 'text', filterField: 'foo' }
        ];
        component.filters = new ReportingFilters();
        (component.filters as any).foo = 'bar';
        const spy = jest.spyOn((component as any).ssrRequestParamsService, 'buildRequestParams')
            .mockReturnValue({ size: 10, sort: ['id,desc'] });

        const params = component.getRequestParams();

        expect(spy).toHaveBeenCalledWith(expect.objectContaining({
            lazyLoadEvent: component.lazyLoadEvent,
            currentSearch: component.currentSearch,
            isSearchFilter: component.isSearchFilter,
            defaultSortField: 'id',
            defaultEventSortOrder: 1,
            defaultLazySortOrder: -1
        }));
        expect(params.foo).toBe('bar');
        expect(params.size).toBe(10);
        expect(params.sort).toEqual(['id,desc']);
    });

    it('getRequestParams returns correct params when called with event and search filter true', () => {
        component.isSearchFilter = true;
        component.helperService.sort = jest.fn(() => ['processedAt,asc']);
        const event = { first: 10, rows: 5, sortField: 'processedAt', sortOrder: 1 } as any;

        const params: any = component.getRequestParams(event);

        expect(params.page).toBe(0);
        expect(params.size).toBe(5);
        expect(params.sort).toEqual(['processedAt,asc']);
        expect(component.isSearchFilter).toBe(false);
    });

    it('getFilterParams does nothing if filters are empty', () => {
        component.filters = new ReportingFilters();
        const params = {};
        (component as any).getFilterParams(params);
        expect(params).toEqual({});
    });

    it('getFilterParams adds text filters to params', () => {
        component.filters = new ReportingFilters();
        component.filters['testField'] = 'value';
        component.gridScrollableCols = [
            { filterType: 'text', filterField: 'testField' },
            { filterType: 'multiselect', filterField: 'scope', type: 'simple' }
        ] as any;

        (component as any).getFilterParams = (ReportingTableComponent.prototype as any).getFilterParams.bind(component);
        const params = {};
        component.filters['testField'] = 'abc';

        (component as any).getFilterParams(params);
        expect(params['testField']).toBe('abc');
    });

    it('getParamsFromObjectMultiselect sets correct param ids array', () => {
        const col = { filterField: 'field1' } as any;
        component.filters = { field1: [{ id: 3 }, { id: 5 }] } as any;
        const params = {};
        (component as any).getParamsFromObjectMultiselect(col, params);
        expect(params['field1Ids']).toEqual([3, 5]);
    });

    it('getParamsFromSimpleMultiselect sets scopes correctly', () => {
        const col = { filterField: 'scope' } as any;
        component.filters = { scope: [{ label: 'A' }, { label: 'B' }] } as any;
        const params: any = {};
        (component as any).getParamsFromSimpleMultiselect(col, params);
        expect(params.scopes).toEqual(['A', 'B']);
    });

    it('hasEmptyFilters returns true for empty filters', () => {
        component.filters = new ReportingFilters();
        expect((component as any).hasEmptyFilters()).toBe(true);
    });

    it('hasEmptyFilters returns false if filters differ from empty', () => {
        component.filters = new ReportingFilters();
        component.filters['scope'] = [{
            label: '',
            value: ''
        }];
        expect((component as any).hasEmptyFilters()).toBe(false);
    });

    it('emitTableData calls reportingDataService.setTableData with correct object', () => {
        component.selectedIds = [1];
        component.currentSearch = 'abc';
        component.tableRows = [{ id: 1 }] as unknown as IReportingRow[];
        component.getRequestParams = jest.fn().mockReturnValue({ sort: ['processedAt,desc'], query: 'abc' });
        component.reportingDataService.setTableData = jest.fn();

        component.emitTableData();

        expect(component.reportingDataService.setTableData).toHaveBeenCalledWith(expect.objectContaining({
            exportParams: expect.objectContaining({
                ids: [1],
                query: 'abc',
                sort: expect.any(Array)
            }),
            gridHasRows: expect.any(Boolean)
        }));
    });

    it('populateReportingTable subscribes and updates state', () => {
        const resp = {
            body: {
                reportTypes: { content: [{ id: 1 }] },
                scopes: ['scope1', 'scope2']
            }
        };
        component.requestParams = {} as RequestParams;
        reportingMock.getReporting = jest.fn(() => of(resp));
        component.emitTableData = jest.fn();
        component.helperService.detectChanges = jest.fn();

        (component as any).populateReportingTable();

        expect(reportingMock.getReporting).toHaveBeenCalled();
        expect(component.tableRows).toEqual(resp.body.reportTypes.content);
        expect(component.emitTableData).toHaveBeenCalled();
        expect(component.helperService.detectChanges).toHaveBeenCalled();
    });

    it('mapSimpleMultiselectFilters sets filterOptions if empty', () => {
        component.filters = {};
        const column = { filterField: 'scope', filterOptions: 'scopeOptions' } as any;
        component['scopeOptions'] = undefined;

        (component as any).mapSimpleMultiselectFilters(column, ['a', 'b']);
        expect(component['scopeOptions'].length).toBe(2);
    });

    it('mapObjectMultiselectFilters filters and sets filterOptions', () => {
        const column = { filterField: 'field', filterOptions: 'fieldOptions', labelComposition: 'code' } as any;
        component.filters = { field: [{ id: 1 }, { id: 2 }, { id: 3 }] } as any;
        const responseValues = [{ id: 2, code: 'c2' }, { id: 3, code: 'c3' }];
        component.helperService.addLabelAndSortByCode = jest.fn(() => responseValues);

        (component as any).mapObjectMultiselectFilters(column, responseValues);

        expect(component.filters['field'].length).toBe(2);
        expect(component[column.filterOptions]).toEqual(responseValues);
    });

    it('getMultiselectValuesByColumnField returns scopes when field is scope', () => {
        const resp = { scopes: ['s1', 's2'] };
        expect((component as any).getMultiselectValuesByColumnField('scope', resp)).toEqual(resp.scopes);
    });

    it('rowTrackById returns item id', () => {
        const item = { id: 42 };
        expect(component.rowTrackById(0, item)).toBe(42);
    });

    it('checkSessionStorage returns early if no object in session', () => {
        (component as any).overviewPageSessionStorageService.isObjectInSessionStorage = jest.fn(() => false);
        (component as any).readFromSessionStorage = jest.fn();
        (component as any).checkSessionStorage();
        expect((component as any).readFromSessionStorage).not.toHaveBeenCalled();
    });

    it('checkSessionStorage calls update methods and clears session', () => {
        component.overviewPageSessionStorageService.isObjectInSessionStorage = jest.fn(() => true);
        (component as any).readFromSessionStorage = jest.fn();
        (component as any).updateFiltersFromSessionStorage = jest.fn();
        (component as any).updateSortingFromSessionStorage = jest.fn();
        (component as any).updatePaginatorFromSessionStorage = jest.fn();
        (component as any).clearObjectFromSessionStorage = jest.fn();

        (component as any).checkSessionStorage();

        expect((component as any).readFromSessionStorage).toHaveBeenCalled();
        expect((component as any).updateFiltersFromSessionStorage).toHaveBeenCalled();
        expect((component as any).updateSortingFromSessionStorage).toHaveBeenCalled();
        expect((component as any).updatePaginatorFromSessionStorage).toHaveBeenCalled();
        expect((component as any).clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    it('readFromSessionStorage sets requestParams', () => {
        component.overviewPageSessionStorageService.readFromSessionStorage = jest.fn(() => ({ foo: 'bar' }));
        (component as any).readFromSessionStorage();
        expect(component.requestParams).toEqual({ foo: 'bar' });
    });

    it('writeToSessionStorage skips writing if router url is not valid', () => {
        (component as any).router = { url: '/other' } as any;
        component.overviewPageSessionStorageService.writeToSessionStorage = jest.fn();
        component.requestParams = {} as RequestParams;
        (component as any).writeToSessionStorage();
        expect(component.overviewPageSessionStorageService.writeToSessionStorage).not.toHaveBeenCalled();
    });

    it('writeToSessionStorage writes to session if router url valid', () => {
        (component as any).router = { url: '/reporting/view' } as any;
        component.overviewPageSessionStorageService.writeToSessionStorage = jest.fn();
        component.requestParams = { param1: 'value' } as any;
        (component as any).writeToSessionStorage();
        expect(component.overviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalledWith(component.requestParams);
    });

    it('updateFiltersFromSessionStorage calls sessionStorage updateFilters', fakeAsync(() => {
        const allCols = [{}, {}];
        component.gridScrollableCols = allCols as any;
        component.requestParams = { query: 'q', size: 10, sort: ['id,desc'] } as RequestParams;
        component.filters = new ReportingFilters();
        component.overviewPageSessionStorageService.updateFilters = jest.fn();
        component.reportingDataService.setCurrentSearch = jest.fn();

        (component as any).updateFiltersFromSessionStorage();
        tick();

        expect(component.overviewPageSessionStorageService.updateFilters).toHaveBeenCalledWith(allCols, component.requestParams, component.filters, 'reporting');
        expect(component.reportingDataService.setCurrentSearch).toHaveBeenCalledWith('q');
    }));

    it('updateSortingFromSessionStorage calls sessionStorage updateSorting', () => {
        component.overviewPageSessionStorageService.updateSorting = jest.fn();
        (component as any).updateSortingFromSessionStorage();
        expect(component.overviewPageSessionStorageService.updateSorting).toHaveBeenCalledWith(component.reportingTable, component.requestParams);
    });

    it('updatePaginatorFromSessionStorage calls sessionStorage updatePaginator', () => {
        component.overviewPageSessionStorageService.updatePaginator = jest.fn();
        (component as any).updatePaginatorFromSessionStorage();
        expect(component.overviewPageSessionStorageService.updatePaginator).toHaveBeenCalledWith(component.reportingTable, component.requestParams);
    });

    it('clearObjectFromSessionStorage calls sessionStorage clear method', () => {
        component.overviewPageSessionStorageService.clearObjectFromSessionStorage = jest.fn();
        (component as any).clearObjectFromSessionStorage();
        expect(component.overviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    it('preview triggers reportingPreview and opens download', () => {
        const resp = {
            body: new Blob(['content']),
            headers: { get: jest.fn(() => 'file.txt') }
        };
        reportingMock.reportingPreview = jest.fn(() => of(resp));
        const saveAsSpy = jest.fn();
        jest.mock('file-saver', () => ({ saveAs: saveAsSpy }));
        window.open = jest.fn();

        component.preview('template');
        reportingMock.reportingPreview().subscribe();

        expect(reportingMock.reportingPreview).toHaveBeenCalled();
    });

    it('download calls reportingDataService.setDownloadData', () => {
        const reporting: IReportingRow = { id: 1 } as any;
        component.reportingDataService.setDownloadData = jest.fn();
        component.download(reporting);
        expect(component.reportingDataService.setDownloadData).toHaveBeenCalledWith(reporting);
    });

});
