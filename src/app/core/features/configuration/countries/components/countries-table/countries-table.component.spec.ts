import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA, QueryList } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { CountriesTableComponent } from './countries-table.component';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { CountriesDataService } from '../../services/countries-data.service';
import { HelperService } from 'app/core/services/helper.service';
import { CountriesService } from '../../services/countries.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { IManagementCountry } from 'app/shared/models/country.model';
import { MultiSelect } from 'primeng/multiselect';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit } from '@fortawesome/free-solid-svg-icons';
import { API_FEATURE_FLAGS_PUBLIC, FeatureFlagsService } from 'app/shared/services/feature-flags.service';
import { FEATURE_FLAG_COUNTRY_FLAGS_FEATURE, FEATURE_FLAG_MASTER_SWITCH } from 'app/shared/constants/feature-flags/feature-flags.constants';

class FakeTable {
    reset = jest.fn();
    first = 0;
}

describe('CountriesTableComponent', () => {
    let component: CountriesTableComponent;
    let fixture: ComponentFixture<CountriesTableComponent>;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;
    let countriesDataService: CountriesDataService;
    let countriesService: CountriesService;
    let helperService: HelperService;
    let cdr: ChangeDetectorRef;

    beforeEach(async () => {
        cdr = { detectChanges: jest.fn() } as unknown as ChangeDetectorRef;

        await TestBed.configureTestingModule({
            imports: [CountriesTableComponent, ReactiveFormsModule, FontAwesomeModule],
            providers: [
                OverviewPageSessionStorageService,
                CountriesDataService,
                provideHttpClient(), provideHttpClientTesting(),
                CountriesService,
                HelperService,
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                { provide: ChangeDetectorRef, useValue: cdr },
                Router,
                SelectionService
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit);

        fixture = TestBed.createComponent(CountriesTableComponent);
        component = fixture.componentInstance;
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
        TestBed.inject(LocationManagementTrackByService);
        countriesDataService = TestBed.inject(CountriesDataService);
        TestBed.inject(ConfigTableFilterService);
        countriesService = TestBed.inject(CountriesService);
        helperService = TestBed.inject(HelperService);
        TestBed.inject(Router);

        component.countriesTable = new FakeTable() as any;
        component.multiselectFilters = new QueryList<any>();
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call setObjectName in constructor', () => {
        const spy = jest.spyOn(overviewPageSessionStorageService, 'setObjectName');
        const tempComp = TestBed.createComponent(CountriesTableComponent).componentInstance;
        expect(tempComp).toBeDefined();
        expect(spy).toHaveBeenCalledWith(expect.anything());
    });

    it('should set innerWidth on ngOnInit (onResize)', () => {
        component.innerWidth = 0;
        component.ngOnInit();
        expect(component.innerWidth).toBe(window.innerWidth);
    });

    it('should listen to search changes and trigger logic', fakeAsync(() => {
        const resp = 'search-term';
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        jest.spyOn(countriesDataService, 'getCurrentSearch').mockReturnValue(of(resp));
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        const getParamsSpy = jest.spyOn(component as any, 'getRequestParams');

        component.listenToSearchChanges();
        tick();

        expect(component.currentSearch).toBe('search-term');
        expect(clearFiltersSpy).toHaveBeenCalled();
        expect(getParamsSpy).toHaveBeenCalled();
    }));

    it('should call clearColumnFilters when clearFilters is called', () => {
        component.filters = {} as any;
        component.multiselectFilters.reset([{ value: ['old'] }, { value: ['old'] }] as unknown as MultiSelect[]);

        component.clearFilters();

        for (const filter of component.multiselectFilters) {
            expect(filter.value).toEqual([]);
        };
    });

    it('should handle event.first when isSearchFilter is true', () => {
        const event = { first: 5, rows: 10 } as any;
        component.lazyLoadEvent = event;
        component.isSearchFilter = true;

        const params = (component as any).getRequestParams(event);

        expect(event.first).toBe(0);
        expect(params.page).toBe(0);
    });

    it('should handle event.first when isSearchFilter is true and apply filters from text fields', () => {
        const event = { first: 5, rows: 10 } as any;
        component.lazyLoadEvent = event;
        component.isSearchFilter = true;

        component.filters = {
            name: 'value1',
            status: 'active',
            description: null,
        } as any;

        component.allCols = [
            { filterField: 'name', filterType: 'text' },
            { filterField: 'status', filterType: 'text' },
            { filterField: 'description', filterType: 'text' },
            { filterField: 'date', filterType: 'date' },
        ] as any;

        const params = (component as any).getRequestParams(event);

        expect(event.first).toBe(0);
        expect(params.page).toBe(0);
        expect(params.name).toBe('value1');
        expect(params.status).toBe('active');
        expect(params.description).toBeUndefined();
        expect(params.date).toBeUndefined();
    });

    it('should update requestParams and call populateCountriesTable on lazyLoad', () => {
        const event = { rows: 10, first: 0 } as any;
        jest.spyOn(component as any, 'getRequestParams').mockReturnValue({ page: 0 });
        const populateSpy = jest.spyOn(component as any, 'populateCountriesTable').mockImplementation(() => { });
        const checkSessionSpy = jest.spyOn(component as any, 'checkSessionStorage').mockImplementation(() => { });

        component.lazyLoad(event);

        expect(component.lazyLoadEvent).toBe(event);
        expect(component.requestParams).toEqual({ page: 0 });
        expect(checkSessionSpy).toHaveBeenCalled();
        expect(populateSpy).toHaveBeenCalled();
    });

    it('should populate countriesTable and call emitTableData and detectChanges', fakeAsync(() => {
        const response = new HttpResponse({
            body: {
                content: [
                    { id: 1, data: {} },
                    { id: 2, data: {} },
                ],
                totalElements: 2,
            },
            status: 200,
            statusText: 'OK',
        });
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;

        jest.spyOn(countriesService, 'getCountries').mockReturnValue(of(response as unknown as HttpResponse<IManagementCountry[]>));
        jest.spyOn(component, 'emitTableData');
        jest.spyOn(helperService, 'detectChanges').mockImplementation(() => { });

        component.requestParams = {};
        (component as any).countriesTable = { first: 0 };
        component.cdr = cdr;
        (component as any).populateCountriesTable();

        tick();
        fixture.detectChanges();

        expect(component.tableRows.length).toBe(2);
        expect(component.totalRecords).toBe(2);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(2);
        expect(component.emitTableData).toHaveBeenCalled();
        expect(helperService.detectChanges).toHaveBeenCalledWith(cdr);
    }));

    it('should call writeToSessionStorage in ngOnDestroy', () => {
        const spy = jest.spyOn(overviewPageSessionStorageService, 'writeToSessionStorage');
        jest.spyOn(component as any, 'writeToSessionStorage').mockImplementation(() => {
            overviewPageSessionStorageService.writeToSessionStorage(component.requestParams);
        });
        component.ngOnDestroy();
        expect(spy).toHaveBeenCalledWith(component.requestParams);
    });

    it('should call overviewPageSessionStorageService session logic in checkSessionStorage', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({
            sort: ['name,asc'],
            page: 1,
            size: 10,
        } as unknown as JSON);
        jest.spyOn(overviewPageSessionStorageService, 'updateFilters');
        jest.spyOn(overviewPageSessionStorageService, 'updateSorting');
        jest.spyOn(overviewPageSessionStorageService, 'updatePaginator');
        jest.spyOn(overviewPageSessionStorageService, 'clearObjectFromSessionStorage');

        (component as any).checkSessionStorage();

        expect(overviewPageSessionStorageService.readFromSessionStorage).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updateFilters).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    describe('country flag decoration', () => {
        // 'XK' and 'ZZ' are deliberately absent from COUNTRY_FLAG_CLASS_MAP so the fallback chain is exercised.
        const buildRows = (): IManagementCountry[] => [
            { id: 1, code: 'GB' },
            { id: 2, code: 'XK', codeAlternative: 'FR' },
            { id: 3, code: 'XK', codeAlternative: 'ZZ', codeIso: 'DE' },
            { id: 4, code: 'XK', codeAlternative: 'ZZ', codeIso: 'QQ' },
            { id: 5 },
        ];

        it('should resolve the flag class from code, then codeAlternative, then codeIso when enabled', () => {
            component.tableRows = buildRows();
            component.isCountryFeatureFlagEnabled.set(true);

            (component as any).applyFeatureFlag();

            expect(component.tableRows.map(row => row._flagClassCode)).toEqual([
                'flag-gb',
                'flag-fr',
                'flag-de',
                'hidden-flag',
                'hidden-flag',
            ]);
        });

        it('should resolve the flag class regardless of country code casing', () => {
            component.tableRows = [{ id: 1, code: 'gb' }, { id: 2, codeIso: 'de' }];
            component.isCountryFeatureFlagEnabled.set(true);

            (component as any).applyFeatureFlag();

            expect(component.tableRows.map(row => row._flagClassCode)).toEqual(['flag-gb', 'flag-de']);
        });

        it('should leave rows undecorated when the feature is disabled', () => {
            component.tableRows = buildRows();
            component.isCountryFeatureFlagEnabled.set(false);

            (component as any).applyFeatureFlag();

            expect(component.tableRows.every(row => row._flagClassCode === undefined)).toBe(true);
        });

        it('should not throw when there are no table rows', () => {
            component.tableRows = undefined as any;
            component.isCountryFeatureFlagEnabled.set(true);

            expect(() => (component as any).applyFeatureFlag()).not.toThrow();
        });

        it('should decorate rows loaded from the API', fakeAsync(() => {
            const response = new HttpResponse({
                body: { content: [{ id: 1, code: 'GB' }], totalElements: 1 },
                status: 200,
                statusText: 'OK',
            });
            component.lazyLoadEvent = { rows: 10, first: 0 } as any;
            component.requestParams = {};
            (component as any).countriesTable = { first: 0 };
            component.isCountryFeatureFlagEnabled.set(true);

            jest.spyOn(countriesService, 'getCountries').mockReturnValue(of(response as unknown as HttpResponse<IManagementCountry[]>));
            jest.spyOn(helperService, 'detectChanges').mockImplementation(() => { });

            (component as any).populateCountriesTable();
            tick();

            expect(component.tableRows[0]._flagClassCode).toBe('flag-gb');
        }));
    });

    describe('country flag feature gating', () => {
        let httpMock: HttpTestingController;

        const createWithFlags = (masterSwitch: boolean, countryFlags: boolean): CountriesTableComponent => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({
                imports: [CountriesTableComponent, ReactiveFormsModule, FontAwesomeModule],
                providers: [
                    OverviewPageSessionStorageService,
                    CountriesDataService,
                    provideHttpClient(), provideHttpClientTesting(),
                    CountriesService,
                    HelperService,
                    { provide: ActivatedRoute, useValue: { params: of({}) } },
                    Router,
                    SelectionService
                ],
                schemas: [NO_ERRORS_SCHEMA],
            });

            TestBed.inject(FaIconLibrary).addIcons(faFilter, faEye, faEdit);
            httpMock = TestBed.inject(HttpTestingController);

            const created = TestBed.createComponent(CountriesTableComponent).componentInstance;
            httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
                [FEATURE_FLAG_MASTER_SWITCH]: masterSwitch,
                [FEATURE_FLAG_COUNTRY_FLAGS_FEATURE]: countryFlags,
            });

            return created;
        };

        afterEach(() => {
            httpMock.verify();
        });

        it('should enable the flag column when the master switch and the country flag are both on', () => {
            expect(createWithFlags(true, true).isCountryFeatureFlagEnabled()).toBe(true);
        });

        it('should keep the flag column disabled when the country flag is off', () => {
            expect(createWithFlags(true, false).isCountryFeatureFlagEnabled()).toBe(false);
        });

        it('should keep the flag column disabled when the master switch is off', () => {
            expect(createWithFlags(false, true).isCountryFeatureFlagEnabled()).toBe(false);
        });

        it('should re-emit to the active listener when the flags are refetched', () => {
            const created = createWithFlags(true, false);
            expect(created.isCountryFeatureFlagEnabled()).toBe(false);

            TestBed.inject(FeatureFlagsService).fetchFeatureFlags().subscribe();
            httpMock.expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
                [FEATURE_FLAG_MASTER_SWITCH]: true,
                [FEATURE_FLAG_COUNTRY_FLAGS_FEATURE]: true,
            });

            expect(created.isCountryFeatureFlagEnabled()).toBe(true);
        });
    });
});















