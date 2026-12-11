import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxByDestinationGridComponent } from './pax-by-destination-grid.component';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { of } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { DatePipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';

describe('PaxByDestinationGridComponent', () => {
    let component: PaxByDestinationGridComponent;
    let fixture: ComponentFixture<PaxByDestinationGridComponent>;
    let paxOverviewDataService: jest.Mocked<PaxOverviewDataService>;
    let paxOverviewService: jest.Mocked<PaxOverviewService>;
    let helperService: jest.Mocked<HelperService>;
    let paxGridService: jest.Mocked<PaxGridService>;

    beforeEach(async () => {
        const mockResponse = {
            body: {
                content: [{ id: 1, subregion: { code: 'SR1', name: 'Subregion 1' } }],
                totalElements: 1,
            }
        };
        paxOverviewDataService = {
            getCurrentSearch: jest.fn().mockReturnValue(of('')),
        } as any;

        paxOverviewService = {
            getPaxByDestination: jest.fn().mockReturnValue(of(mockResponse)),
        } as any;

        helperService = {
            setLabelOnEntity: jest.fn((entity, keys) => `${entity.code} - ${entity.name}`),
            detectChanges: jest.fn(),
        } as any;

        paxGridService = {
            getGridFrozenWidth: jest.fn().mockReturnValue(100),
            getScrollableColumns: jest.fn(),
            hasScrollableColumns: jest.fn().mockReturnValue(false),
            getColumnHeader: jest.fn(),
        } as any;

        await TestBed.configureTestingModule({
            imports: [PaxByDestinationGridComponent, TableModule, PaginatorModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                DatePipe,
                PaxOverviewParamsService,
                { provide: PaxOverviewDataService, useValue: paxOverviewDataService },
                { provide: PaxOverviewService, useValue: paxOverviewService },
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn() } },
                { provide: HelperService, useValue: helperService },
                { provide: PaxGridService, useValue: paxGridService },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxByDestinationGridComponent);
        component = fixture.componentInstance;
    });

    it('should call listenToSearchChanges on init', () => {
        jest.spyOn(component, 'listenToSearchChanges');
        component.ngOnInit();
        expect(component.listenToSearchChanges).toHaveBeenCalled();
    });

    it('should set currentSearch and reset table on search change', () => {
        const mockSearch = 'test';
        component.lazyLoadEvent = { rows: 10, first: 0 };
        paxOverviewDataService.getCurrentSearch.mockReturnValue(of(mockSearch));
        component.listenToSearchChanges();
        expect(component.currentSearch).toBe(mockSearch);
    });

    it('should populate the table with data on lazy load', () => {
        const event: LazyLoadEvent = { first: 0, rows: 10 };
        const config = { subregions: [{ shortName: 'subregion1' }], countries: [{ name: 'country1' }], companies: [{ name: 'company1' }] };
        component.configuration = config;
        component.period = { startDate: new Date(), endDate: new Date() };
        component.lazyLoad(event);
        expect(component.lazyLoadEvent).toEqual(event);
        expect(paxOverviewService.getPaxByDestination).toHaveBeenCalledWith(component.getRequestParams(event));
    });

    it('should populate the table with search data on lazy load', () => {
        const event: LazyLoadEvent = { first: 0, rows: 10 };
        const config = { subregions: [{ shortName: 'subregion1' }], countries: [{ name: 'country1' }], companies: [{ name: 'company1' }] };
        component.isSearchFilter = true;
        component.paxByDestinationTable = {} as any;
        component.configuration = config;
        component.period = { startDate: new Date(), endDate: new Date() };
        component.getRequestParams(event);
        expect(component.isSearchFilter).toEqual(false);
        expect(component.paxByDestinationTable?.first).toEqual(0);
    });

    it('should call refreshGrid and populate the table', () => {
        jest.spyOn(component, 'populatePaxByDestinationTable');
        component.refreshGrid();
        expect(component.populatePaxByDestinationTable).toHaveBeenCalled();
    });

    it('should toggle hideZeros flag and repopulate table', () => {
        const config = { subregions: [{ shortName: 'subregion1' }], countries: [{ name: 'country1' }], companies: [{ name: 'company1' }] };
        component.configuration = config;
        component.period = { startDate: new Date(), endDate: new Date() };
        component.hideZeros = false;
        component.toggleZeros();

        expect(component.hideZeros).toBe(true);
    });

    it('should skip setting columns if rows are empty or undefined', () => {
        component.setPeriodColumns([]);
        component.setPeriodColumns(null);
        expect(component.allCols.length).toBe(5);
    });

    it('should set frozen column for the first period and push new unique headers', () => {
        const rows = [{
            values: [
                { period: 202401 }, { period: 202402 }
            ]
        }];

        component.setPeriodColumns(rows);

        expect(paxGridService.getColumnHeader).toHaveBeenCalledTimes(2);
        expect(component.allCols.length).toBe(6);
        expect(component.allCols[0].frozen).toBe(true);
        expect(component.allCols[1].frozen).toBe(true);
    });

    it('should not push duplicate columns by header', () => {
        const rows = [{
            values: [{ period: 202403 }]
        }];

        component.allCols = [{ header: 'Header 202403' }];
        component.setPeriodColumns(rows);

        expect(component.allCols.length).toBe(2);
    });
    it('should update visibleCols with scrollable subset and update bounds', () => {
        component.scrollableColumns = [
            { field: 'value', frozen: false },
            { field: 'value', frozen: false },
            { field: 'other', frozen: false }
        ];

        component.visibleCols = [
            { field: 'value', frozen: false },
            { field: 'static', frozen: true }
        ];

        const event = { first: 1, rows: 2 };
        (component as any).setNumberOfColumns = jest.fn();

        component.changeColumnsPage(event);

        expect(component.visibleCols).toEqual([
            { field: 'static', frozen: true },
            { field: 'value', frozen: false },
            { field: 'other', frozen: false }
        ]);
        expect(component.upperBoundColumn).toBe(3);
        expect(component.lowerBoundColumn).toBe(1);
        expect((component as any).setNumberOfColumns).toHaveBeenCalled();
    });
    it('should return row with all entity labels set correctly', () => {
        const row = {
            subregion: { code: 'SR', name: 'Subregion', shortName: 'SRG' },
            country: { code: 'C1', name: 'Country' },
            company: { code: 'CMP', name: 'Company' },
            operation: { code: 'OP', name: 'Operation' },
            destinationCountry: { code: 'D1', name: 'DestCountry' }
        };

        const result = component.setLabels(row, 99);

        expect(result.id).toBe(99);
        expect(result.subregion.label).toBe('SR - Subregion');
        expect(result.country.label).toBe('C1 - Country');
        expect(result.company.label).toBe('CMP - Company');
        expect(result.operation.label).toBe('OP - Operation');
        expect(result.destinationCountry.label).toBe('D1 - DestCountry');
    });
    it('should populate pax by destination table correctly', () => {
        const mockContent = [
            {
                subregion: { code: 'SR', name: 'Subregion' },
                country: { code: 'CT', name: 'Country' },
                company: { code: 'CO', name: 'Company' },
                operation: { code: 'OP', name: 'Operation' },
                destinationCountry: { code: 'DC', name: 'Destination' },
                values: [{ period: 1 }, { period: 2 }]
            }
        ];
        const mockResponse = new HttpResponse({
            body: {
                content: mockContent,
                totalElements: 1
            } as any
        });

        jest.spyOn(component['paxOverviewService'], 'getPaxByDestination').mockReturnValue(of(mockResponse));
        jest.spyOn(component as any, 'setPeriodColumns');
        jest.spyOn(component as any, 'setVisibleColumns');
        jest.spyOn(component as any, 'setNumberOfColumns');
        jest.spyOn(component['helperService'], 'detectChanges');

        (component as any).paxByDestinationTable = { first: 0 };

        component.populatePaxByDestinationTable();

        expect(component.setPeriodColumns).toHaveBeenCalledWith(mockContent);
        expect(component.setVisibleColumns).toHaveBeenCalled();
        expect((component as any).setNumberOfColumns).toHaveBeenCalled();
        expect(component.tableRows.length).toBe(1);
        expect(component.totalRecords).toBe(1);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(1);
        expect(component['helperService'].detectChanges).toHaveBeenCalled();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });
});
