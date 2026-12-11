import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadableTableComponent } from './downloadable-table.component';
import { of, Subject } from 'rxjs';
import { Router } from '@angular/router';
import { SelfServiceReportingService } from 'app/core/services';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ChangeDetectorRef, QueryList } from '@angular/core';
import { DownloadableReportsFilters } from 'app/core/features/self-service-reporting/models/downloadable-reports-filters.model';
import { DownloadableReportsDataService } from 'app/core/features/self-service-reporting/services/downloadable-reports-data.service';
import { DownloadableReportsService } from 'app/core/features/self-service-reporting/services/downloadable-reports.service';
import { MultiSelect } from 'primeng/multiselect';
import { RequestParams, SsrRequestParamsService } from 'app/core/features/self-service-reporting/services/ssr-request-params.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faFileExcel } from '@fortawesome/free-solid-svg-icons';

describe('DownloadableTableComponent', () => {
    let component: DownloadableTableComponent;
    let fixture: ComponentFixture<DownloadableTableComponent>;

    const mockDownloadableReportsService = {
        getDownloadableReports: jest.fn(),
        downloadableReportsPreview: jest.fn()
    };

    const mockDownloadableReportsDataService = {
        getCurrentSearch: jest.fn(),
        setCurrentSearch: jest.fn(),
        setTableData: jest.fn()
    };

    const mockOverviewPageSessionStorageService = {
        setObjectName: jest.fn(),
        isObjectInSessionStorage: jest.fn(),
        readFromSessionStorage: jest.fn(),
        updateFilters: jest.fn(),
        updateSorting: jest.fn(),
        updatePaginator: jest.fn(),
        clearObjectFromSessionStorage: jest.fn(),
        writeToSessionStorage: jest.fn()
    };

    const mockRouter = { url: '/downloadableReports/view' };

    const mockSelfServiceReportingService = {
        downloadableReportsTableRefresh$: new Subject<void>().asObservable()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DownloadableTableComponent, FontAwesomeModule],
            providers: [
                { provide: DownloadableReportsService, useValue: mockDownloadableReportsService },
                { provide: DownloadableReportsDataService, useValue: mockDownloadableReportsDataService },
                { provide: OverviewPageSessionStorageService, useValue: mockOverviewPageSessionStorageService },
                { provide: Router, useValue: mockRouter },
                { provide: SelfServiceReportingService, useValue: mockSelfServiceReportingService },
                { provide: ChangeDetectorRef, useValue: { detectChanges: jest.fn() } },
                SsrRequestParamsService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faFileExcel);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(DownloadableTableComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to search changes', () => {
        const subject = new Subject<string>();
        mockDownloadableReportsDataService.getCurrentSearch.mockReturnValue(subject.asObservable());

        fixture.detectChanges();
        component.ngOnInit();

        subject.next('searchQuery');
        expect(component.currentSearch).toBe('searchQuery');
    });

    it('should call getDownloadableReports on lazy load', () => {
        const response = {
            body: {
                content: [{ id: 1, country: { id: 1, code: 'US', name: 'USA' } }],
                totalElements: 1,
                countries: [{ id: 1, code: 'US', name: 'USA' }]
            }
        };
        mockDownloadableReportsService.getDownloadableReports.mockReturnValue(of(response));
        component.lazyLoad({ first: 0, rows: 10 });
        expect(mockDownloadableReportsService.getDownloadableReports).toHaveBeenCalled();
        expect(component.lastRecord).toBeUndefined();
    });

    it('should return early if filters are empty in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(true);
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(params).toEqual({});
    });

    it('should add text filters to params in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(false);
        component.gridScrollableCols = [
            { filterType: 'text', filterField: 'name' },
            { filterType: 'text', filterField: 'city' },
        ] as any;
        component.filters = {
            name: 'Test',
            code: 'New York',
        };
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(params).toEqual({ name: 'Test'});
    });

    it('should call getParamsFromObjectMultiselect for object type in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(false);
        const mockCol = { filterType: 'multiselect', filterField: 'role', type: 'object' };
        component.gridScrollableCols = [mockCol] as any;
        component.filters = { role: [{ id: 1 }] } as any;
        const spy = jest.spyOn(component as any, 'getParamsFromObjectMultiselect');
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(spy).toHaveBeenCalledWith(mockCol, params);
    });

    it('should call mapObjectMultiselectFilters for object type columns in mapMultiselectFilters', () => {
        const mockColumn = { filterType: 'multiselect', type: 'object', field: 'roles' };
        component.gridScrollableCols = [mockColumn] as any;
        const spy = jest.spyOn(component as any, 'mapObjectMultiselectFilters');
        jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue([{ id: 1, label: 'Admin' }]);
        (component as any).mapMultiselectFilters({} as any);
        expect(spy).toHaveBeenCalled();
    });

    it('should call mapSimpleMultiselectFilters for non-object type columns in mapMultiselectFilters', () => {
        const mockColumn = { filterType: 'multiselect', type: 'string', field: 'departments' };
        component.gridScrollableCols = [mockColumn] as any;
        const spy = jest.spyOn(component as any, 'mapSimpleMultiselectFilters');
        jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue(['HR', 'IT']);
        (component as any).mapMultiselectFilters({} as any);
        expect(spy).toHaveBeenCalled();
    });

    it('should emit table data correctly', () => {
        component['tableRows'] = [{ id: 1 } as any];
        component.selectedIds = [1];
        component.getRequestParams = jest.fn().mockReturnValue({ sort: ['processedAt,desc'], query: 'abc' });
        component.emitTableData();

        expect(mockDownloadableReportsDataService.setTableData).toHaveBeenCalledWith(expect.objectContaining({
            exportParams: {
                ids: [1],
                sort: ['processedAt,desc']
            },
            gridHasRows: true
        }));
    });

    it('should call download and save file', () => {
        const fileMock = new Blob(['fake content']);
        const response = { body: fileMock, headers: { get: () => 'test-file.txt' } };

        mockDownloadableReportsService.downloadableReportsPreview.mockReturnValue(of(response));

        window.open = jest.fn();
        const saveAs = jest.fn();
        jest.mock('file-saver', () => ({ saveAs }));

        component.download('preview', '123');

        expect(mockDownloadableReportsService.downloadableReportsPreview).toHaveBeenCalledWith('123', {
            requestType: 'preview',
            reportId: '123'
        });
    });

    it('should reset selected locations', () => {
        component.selectedIds = [1, 2];
        component.resetSelectedLocations();
        expect(component.selectedIds).toEqual([]);
    });

    it('should clear filters and table filters', () => {
        component.filters.country = [{ code: 'UK' }];
        component.downloadableTable = { reset: jest.fn(), first: 0 } as any;
        component.multiselectFilters = [
            { value: 'x' },
            { value: 'y' },
        ] as unknown as QueryList<MultiSelect>;

        component.clearFilters();

        expect(component.filters.country).toBeUndefined();
        expect(component.downloadableTable.reset).toHaveBeenCalled();
        expect(component.multiselectFilters[0].value).toBeNull();
        expect(component.multiselectFilters[1].value).toBeNull();
    });

    it('should call getRequestParams with event and sort fallback', () => {
        component.helperService.sort = jest.fn().mockReturnValue(['processedAt,desc']);
        const result: any = component.getRequestParams({ rows: 10, first: 0, sortField: null, sortOrder: null });
        expect(result.sort).toEqual(['processedAt,desc']);
    });

    it('getRequestParams delegates to SsrRequestParamsService with override and merges filters', () => {
        component.lazyLoadEvent = { rows: 10, sortField: null, sortOrder: null };
        component.downloadableTable = { first: 0 } as any;
        component.gridScrollableCols = [
            { filterType: 'text', filterField: 'name' }
        ];
        component.filters = new DownloadableReportsFilters();
        (component.filters as any).name = 'Test';
        const spy = jest.spyOn((component as any).ssrRequestParamsService, 'buildRequestParams')
            .mockReturnValue({ size: 10, sort: ['requestedAt,desc'] });

        const params: any = component.getRequestParams();

        expect(spy).toHaveBeenCalledWith(expect.objectContaining({
            defaultSortField: 'requestedAt',
            defaultEventSortOrder: -1,
            defaultLazySortOrder: -1,
            noEventSortOrderOverride: -1
        }));
        expect(params.name).toBe('Test');
        expect(params.size).toBe(10);
        expect(params.sort).toEqual(['requestedAt,desc']);
    });

    it('getRequestParams sets event.first to 0 when isSearchFilter is true', () => {
        component.isSearchFilter = true;
        const event = { first: 20, rows: 10, sortField: null, sortOrder: null };
        jest.spyOn((component as any).ssrRequestParamsService, 'buildRequestParams')
            .mockReturnValue({ size: 10, sort: ['processedAt,desc'] });

        component.getRequestParams(event);

        expect(event.first).toBe(0);
        expect(component.isSearchFilter).toBe(false);
    });

    it('should call getRequestParams without event and sort newest reports first', () => {
        component.lazyLoadEvent = { rows: 10, sortField: null, sortOrder: null } as any;
        component.downloadableTable = { first: 0 } as any;
        const result: any = component.getRequestParams();
        expect(result.sort).toEqual(['requestedAt,desc']);
    });

    it('should return true from hasEmptyFilters when filters are empty', () => {
        component.filters = new DownloadableReportsFilters();
        expect(component['hasEmptyFilters']()).toBe(true);
    });

    it('should call getParamsFromObjectMultiselect if multiselect filters exist', () => {
        const column = { filterField: 'country', type: 'object' } as any;
        component.filters = { country: [{ id: 1 }] } as any;
        const params = {};
        component['getParamsFromObjectMultiselect'](column, params);
        expect(params).toHaveProperty('countryIds');
    });

    it('should map object multiselect filters and sort with label', () => {
        const column = {
            filterField: 'country',
            labelComposition: ['name'],
            type: 'object',
            filterOptions: 'countryOptions'
        } as any;
        component.filters = { country: [] } as any;

        component['mapObjectMultiselectFilters'](column, [{ id: 1, name: 'US' }]);
        expect(component[column.filterOptions]).toBeDefined();
    });

    it('should map object multiselect filters and sort with code', () => {
        const column = {
            filterField: 'country',
            labelComposition: ['code'],
            type: 'object',
            filterOptions: 'countryOptions'
        } as any;
        component.filters = { country: [] } as any;

        component['mapObjectMultiselectFilters'](column, [{ id: 1, name: 'US', code: 'USA' }]);
        expect(component[column.filterOptions]).toBeDefined();
    });

    it('should return countries from getMultiselectValuesByColumnField', () => {
        const response = { body: { countries: [{ id: 1 }] } };
        const result = component['getMultiselectValuesByColumnField']('country', response);
        expect(result).toEqual([{ id: 1 }]);
    });

    it('should call setLabelOnAllFields and return modified row', () => {
        const result = component['setLabelOnAllFields']({ country: { code: 'US', name: 'USA' } } as any);
        expect(result.country.label).toBe('US - USA');
    });

    it('should call not checkSessionStorage and read session storage', () => {
        mockOverviewPageSessionStorageService.isObjectInSessionStorage.mockReturnValue(true);
        mockOverviewPageSessionStorageService.readFromSessionStorage.mockReturnValue({ query: 'abc' });
        const setCurrentSearchSpy = jest.spyOn(mockDownloadableReportsDataService, 'setCurrentSearch');
        (component as any).checkSessionStorage();
        expect(setCurrentSearchSpy).not.toHaveBeenCalled();
    });

    it('should write to sessionStorage if in module and on view page', () => {
        component.requestParams = { query: 'x', size: 10, sort: ['processedAt,desc'] } as RequestParams;
        (component as any).writeToSessionStorage();
        expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });

    it('should call updateSortingFromSessionStorage', () => {
        component.downloadableTable = {} as any;
        component['requestParams'] = {} as RequestParams;
        (component as any).updateSortingFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
    });

    it('should call updatePaginatorFromSessionStorage', () => {
        component.downloadableTable = {} as any;
        component['requestParams'] = {} as RequestParams;
        (component as any).updatePaginatorFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
    });

    it('should call clearObjectFromSessionStorage', () => {
        (component as any).clearObjectFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    it('rowTrackById should return a unique key from reportId and requestedAt', () => {
        const id = component.rowTrackById(0, {
            reportId: { id: 5 },
            requestedAt: '2026-09-18T11:02:05.7333078'
        });
        expect(id).toBe('5-2026-09-18T11:02:05.7333078');
    });

    it('should destroy component and write session storage', () => {
        component.ngOnDestroy();
        expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });
});
