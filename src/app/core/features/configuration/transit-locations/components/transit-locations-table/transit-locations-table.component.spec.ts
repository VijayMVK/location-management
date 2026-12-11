import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TransitLocationsTableComponent } from './transit-locations-table.component';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { HelperService } from 'app/core/services/helper.service';
import { TransitLocationsDataService } from '../../services/transit-locations-data.service';
import { TransitLocationsService } from '../../services/transit-locations.service';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { TableModule } from 'primeng/table';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { RowSelectedPipe } from 'app/shared/pipes/row-selected.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit } from '@fortawesome/free-solid-svg-icons';

describe('TransitLocationsTableComponent', () => {
    let component: TransitLocationsTableComponent;
    let fixture: ComponentFixture<TransitLocationsTableComponent>;
    let transitLocationsDataService: TransitLocationsDataService;
    let transitLocationsService: TransitLocationsService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TableModule, TransitLocationsTableComponent, RowSelectedPipe, FontAwesomeModule],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                { provide: Router, useValue: { url: '/some-path/transit-locations' } },
                OverviewPageSessionStorageService,
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn(), trackByField: jest.fn() } },
                { provide: MatDialog, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
                { provide: ConfigTableFilterService, useValue: {} },
                HelperService,
                SelectionService,
                TransitLocationsDataService,
                TransitLocationsService
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit);

        fixture = TestBed.createComponent(TransitLocationsTableComponent);
        component = fixture.componentInstance;
        transitLocationsDataService = TestBed.inject(TransitLocationsDataService);
        transitLocationsService = TestBed.inject(TransitLocationsService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
        component.locationManagementTrackByService = { trackByField: jest.fn() } as any;
        component.multiselectFilters = {
            toArray: () => [],
            forEach: jest.fn(),
            length: 0,
            [Symbol.iterator]: function* () { }
        } as any;
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(transitLocationsDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters and tableRows when listening to search', fakeAsync(() => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        jest.spyOn(transitLocationsService, 'getTransitLocations').mockReturnValue(
            of(new HttpResponse({ body: { transitLocations: { content: [], totalElements: 0 }, types: [], countries: [], cities: [] } }))
        );
        component.tableRows = [{ id: 1 }, { id: 2 }];
        component.transitLocationsTable = { first: 0, reset: jest.fn() } as any;

        component.ngOnInit();
        component.lazyLoadEvent = { rows: 20, first: 0 };
        transitLocationsDataService.setCurrentSearch('abc');

        tick();
        expect(clearFiltersSpy).toHaveBeenCalled();
        tick();
    }));

    it('should populate transit location table when lazy loading', () => {
        const populateSpy = jest.spyOn(transitLocationsService, 'getTransitLocations');
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({ sort: ['id,desc'] });

        component.ngOnInit();
        component.lazyLoad({});

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', fakeAsync(() => {
        const body = { transitLocations: { content: [{ id: 1, terminals: [] }], totalElements: 1 }, types: [], countries: [], cities: [] };
        jest.spyOn(transitLocationsService, 'getTransitLocations').mockReturnValue(of(new HttpResponse({ body })));
        jest.spyOn(component.helperService, 'setLabelOnEntity').mockReturnValue('Label');
        jest.spyOn(component.helperService, 'addLabelToElements').mockReturnValue([]);
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');
        component.transitLocationsTable = { first: 0 } as any;
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;

        component.ngOnInit();
        component.lazyLoad({});

        tick();
        expect(emitTableDataSpy).toHaveBeenCalled();
    }));


    describe('getFilterParams', () => {
        it('should call the appropriate multiselect and text filter methods', () => {
            const params = {};
            component.filters = { type: [{ label: 'Warehouse' }] } as any;
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'multiselect', filterField: 'type', type: 'simple' },
            ] as IGridColumn[];
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);
            jest.spyOn(component as any, 'getParamsFromSimpleMultiselect');
            (component as any).getFilterParams(params);
            expect((component as any).getParamsFromSimpleMultiselect).toHaveBeenCalledWith(
                expect.objectContaining({ filterField: 'type' }), params
            );
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should map filters for simple multiselects', () => {
            const col = { filterField: 'type' } as IGridColumn;
            const params = {};
            component.filters = { type: [{ label: 'Warehouse' }] } as any;
            (component as any).getParamsFromSimpleMultiselect(col, params);
            expect(params).toEqual({ types: ['Warehouse'] });
        });
    });

    describe('mapMultiselectFilters', () => {
        it('should call the appropriate mapping methods for each column', () => {
            const column = { filterField: 'type', filterType: 'multiselect', type: 'simple', filterOptions: 'typeOptions' } as IGridColumn;
            const responseValues = ['Warehouse', 'Port'];
            const resp = { type: responseValues };
            component.allCols = [column];
            component.filters = { type: [] } as any;
            (component as any).typeOptions = [];
            jest.spyOn(component as any, 'mapSimpleMultiselectFilters');
            (component as any).mapMultiselectFilters(resp);
            expect((component as any).mapSimpleMultiselectFilters).toHaveBeenCalled();
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should update filters and options for a simple column', () => {
            const column = { filterField: 'type', filterOptions: 'typeOptions' } as IGridColumn;
            const responseValues = ['Warehouse', 'Port'];
            component.filters = { type: [] } as any;
            (component as any).mapSimpleMultiselectFilters(column, responseValues);
            expect((component as any)[column.filterOptions]).toEqual([
                { id: 0, label: 'Warehouse' },
                { id: 1, label: 'Port' },
            ]);
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should update filters and options for an object column', () => {
            const column = { filterField: 'location', labelComposition: ['code'], filterOptions: 'locationOptions' } as IGridColumn;
            const responseValues = [{ id: 1, code: 'LOC001' }, { id: 2, code: 'LOC002' }];
            component.filters = { location: [{ id: 1 }] } as any;
            const helperService = TestBed.inject(HelperService);
            helperService.addLabelAndSortByCode = jest.fn().mockReturnValue([{ id: 1, label: 'LOC001' }, { id: 2, label: 'LOC002' }]);
            (component as any).mapObjectMultiselectFilters(column, responseValues);
            expect((component as any)[column.filterOptions]).toEqual([
                { id: 1, label: 'LOC001' },
                { id: 2, label: 'LOC002' },
            ]);
        });
    });
});















