import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { CitiesDataService } from '../../services/cities-data.service';
import { CitiesService } from '../../services/cities.service';
import { HelperService } from 'app/core/services/helper.service';
import { CitiesTableComponent } from './cities-table.component';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { ICity } from 'app/shared/models/city.model';
import { CitiesLockService } from 'app/core/features/configuration/cities/services/cities-lock.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch } from '@fortawesome/free-solid-svg-icons';
import { ConfigurationPermissionsService } from '../../../shared/services/configuration-permissions.service';

class FakeTable {
    reset = jest.fn();
    first = 0;
}

describe('CitiesTableComponent', () => {
    let component: CitiesTableComponent;
    let fixture: ComponentFixture<CitiesTableComponent>;
    let citiesDataService: CitiesDataService;
    let citiesLockService: CitiesLockService;
    let citiesService: CitiesService;
    let helperService: HelperService;
    let cdr: ChangeDetectorRef;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, CitiesTableComponent, FontAwesomeModule],
            providers: [
                LocationManagementTrackByService,
                provideHttpClient(),
                provideHttpClientTesting(),
                CitiesDataService,
                CitiesService,
                HelperService,
                { provide: ChangeDetectorRef, useValue: { detectChanges: jest.fn(), markForCheck: jest.fn() } },
                CitiesLockService,
                { provide: 'ConfigTableFilterService', useValue: {} },
                SelectionService,
                { provide: ConfigurationPermissionsService, useValue: {isHiddenForMostPermissiveRole: jest.fn().mockReturnValue(false)} }
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch);

        fixture = TestBed.createComponent(CitiesTableComponent);
        component = fixture.componentInstance;
        TestBed.inject(LocationManagementTrackByService);
        citiesDataService = TestBed.inject(CitiesDataService);
        citiesService = TestBed.inject(CitiesService);
        helperService = TestBed.inject(HelperService);
        citiesLockService = TestBed.inject(CitiesLockService);
        cdr = { detectChanges: jest.fn(), markForCheck: jest.fn() } as any;

        component.citiesTable = new FakeTable() as any;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set innerWidth on ngOnInit (onResize)', () => {
        component.innerWidth = 0;
        const listenToGridRefreshSpy = jest.spyOn(component, 'listenToGridRefresh').mockImplementation();
        component.ngOnInit();
        expect(component.innerWidth).toBe(window.innerWidth);
        expect(listenToGridRefreshSpy).toHaveBeenCalled();
    });

    it('should subscribe to search changes and trigger related methods', fakeAsync(() => {
        const resp = 'search-term';
        component.lazyLoadEvent = { rows: 10, first: 0, sortField: 'id', sortOrder: -1 } as any;
        jest.spyOn(citiesDataService, 'getCurrentSearch').mockReturnValue(of(resp));
        jest.spyOn(citiesService, 'getCities').mockReturnValue(
            timer(0).pipe(map(() => new HttpResponse({body: {content: [], totalElements: 0}} as any)))
        );
        jest.spyOn(helperService, 'setLabelOnEntity').mockReturnValue('Label');
        jest.spyOn(helperService, 'sort').mockReturnValue(['id,desc']);
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        component.tableRows = [{ id: 1 }, { id: 2 }];

        component.listenToSearchChanges();
        tick();

        expect(component.currentSearch).toBe(resp);
        expect(clearFiltersSpy).toHaveBeenCalled();
    }));

    it('should subscribe to search changes and trigger related methods', fakeAsync(() => {
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        jest.spyOn(citiesDataService, 'getGridRefresh').mockReturnValue(of(true));
        const populateCitiesTableSpy = jest.spyOn((component as any), 'populateCitiesTable').mockImplementation();
        component.listenToGridRefresh();
        tick();
        expect(populateCitiesTableSpy).toHaveBeenCalled();
    }));

    it('should update requestParams and call populateCitiesTable on lazyLoad', () => {
        const populateSpy = jest.spyOn(component as any, 'populateCitiesTable').mockImplementation(() => {});
        const fakeEvent = { rows: 10, first: 0 };

        component.lazyLoad(fakeEvent);

        expect(component.lazyLoadEvent).toBe(fakeEvent);
        expect(component.requestParams).toBeDefined();
        expect(populateSpy).toHaveBeenCalled();
    });

    it('should clear filters and reset table', () => {
        component.filters = { test: 'value' } as any;
        component.clearFilters();
        expect(component.filters).toBeInstanceOf(Object);
        expect(component.citiesTable.reset).toHaveBeenCalled();
    });

    it('should emit correct exportParams and call setTableData', () => {
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        component.tableRows = [{}, {}] as any;
        component.currentSearch = 'q';
        jest.spyOn(citiesDataService, 'setTableData');

        component.emitTableData();

        expect(citiesDataService.setTableData).toHaveBeenCalledWith(
            expect.objectContaining({
                exportParams: expect.objectContaining({
                    query: 'q'
                }),
                gridHasRows: true,
            }),
        );
    });

    it('should call openAddEditDialog from citiesDataService', () => {
        const spy = jest.spyOn(citiesLockService, 'openAddEditDialog');
        component.openAddEditDialog({ id: 5, name: 'AA' });
        expect(spy).toHaveBeenCalledWith({ id: 5, name: 'AA' });
    });

    it('should call setLabel from helperService in setLabelOnAllFields', () => {
        const row = { country: { code: '123', name: 'Test' } };
        jest.spyOn(helperService, 'setLabelOnEntity').mockReturnValue('123 - Test');
        const result = (component as any).setLabelOnAllFields(row);
        expect(helperService.setLabelOnEntity).toHaveBeenCalledWith(row.country, ['code', 'name']);
        expect(result.country.label).toBe('123 - Test');
    });

    it('should call detectChanges from helperService in populateCitiesTable', fakeAsync(() => {
        const response = new HttpResponse({
            body: {
                content: [{ id: 1, data: {} }],
                totalElements: 1,
            },
            status: 200,
            statusText: 'OK',
        });
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;

        jest.spyOn(citiesService, 'getCities').mockReturnValue(of(response as unknown as HttpResponse<ICity[]>));
        jest.spyOn(helperService, 'setLabelOnEntity').mockReturnValue('Label');
        jest.spyOn(helperService, 'detectChanges').mockImplementation(() => {});

        component.requestParams = {};
        component.cdr = cdr;
        (component as any).populateCitiesTable();

        tick();
        fixture.detectChanges();
        expect(component.tableRows.length).toBe(1);
        expect(component.totalRecords).toBe(1);
        expect(component.helperService.detectChanges).toHaveBeenCalledWith(cdr);
    }));

    it('should add filter values to params in getFilterParams', () => {
        component.filters = {
            name: 'test',
            code: 'abc',
            other: '',
        } as any;

        component.allCols = [
            { filterField: 'name', filterType: 'text' },
            { filterField: 'code', filterType: 'text' },
            { filterField: 'date', filterType: 'date' },
        ] as any;

        jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);

        const params: any = {};
        (component as any).getFilterParams(params);

        expect(params).toEqual({
            name: 'test',
            code: 'abc',
        });
    });
});