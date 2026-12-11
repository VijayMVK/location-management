import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { HelperService } from 'app/core/services/helper.service';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { TableModule } from 'primeng/table';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OperationsTableComponent } from './operations-table.component';
import { OperationsDataService } from '../../services/operations-data.service';
import { OperationsService } from '../../services/operations.service';
import { of } from 'rxjs';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { SelectionService } from 'app/shared/services/selection.service';

describe('OperationsTableComponent', () => {
    let component: OperationsTableComponent;
    let fixture: ComponentFixture<OperationsTableComponent>;
    let operationsDataService: OperationsDataService;
    let operationsService: OperationsService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [ TableModule, OperationsTableComponent ],
            providers: [
                { provide: Router, useValue: { url: '/some-path/transit-locations' } },
                OverviewPageSessionStorageService,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn() } },
                { provide: MatDialog, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
                HelperService,
                SelectionService,
                OperationsDataService,
                OperationsService
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(OperationsTableComponent);
        component = fixture.componentInstance;
        operationsDataService = TestBed.inject(OperationsDataService);
        operationsService = TestBed.inject(OperationsService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(operationsDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = {rows: 20};
        operationsDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate operations table when lazy loading', () => {
        const populateSpy = jest.spyOn(operationsService, 'getOperations');
        jest.spyOn(overviewPageSessionStorageService,'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({sort: ['id,desc']});

        component.ngOnInit();
        component.lazyLoad({});

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', () => {
        const body = {operations: {content: [], totalElements: 0}, types: [], countries: [], cities: []};
        jest.spyOn(operationsService, 'getOperations').mockReturnValue(of(new HttpResponse({body})));
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');

        component.ngOnInit();
        component.lazyLoad({});

        expect(emitTableDataSpy).toHaveBeenCalled();
    });

    describe('getFilterParams', () => {
        it('should call the appropriate multiselect and text filter methods', () => {
            const params = {};
            component.filters = { type: [{ label: 'Warehouse' }] } as any;
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'multiselect', filterField: 'type', type: 'object' },
            ] as IGridColumn[];
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);
            const getParamsFromObjectMultiselect = jest.spyOn(component as any, 'getParamsFromObjectMultiselect');
            (component as any).getFilterParams(params);
            expect(getParamsFromObjectMultiselect).toHaveBeenCalled();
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
            jest.spyOn(component, 'mapSimpleMultiselectFilters');
            jest.spyOn(component, 'getMultiselectValuesByColumnField').mockReturnValue([]);
            component.mapMultiselectFilters(resp);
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















