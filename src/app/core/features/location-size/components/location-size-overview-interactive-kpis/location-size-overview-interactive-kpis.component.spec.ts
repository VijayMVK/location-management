import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewInteractiveKpisComponent } from './location-size-overview-interactive-kpis.component';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { LOCATION_SIZE_NO_SQM_KPI_FILTER, LOCATION_SIZE_WARNINGS_KPI_FILTER } from 'app/shared/constants/location-size-overview-kpis.constants';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { HelperService } from 'app/core/services/helper.service';

describe('LocationSizeOverviewInteractiveKpisComponent', () => {
    let component: LocationSizeOverviewInteractiveKpisComponent;
    let fixture: ComponentFixture<LocationSizeOverviewInteractiveKpisComponent>;
    let locationSizeOverviewDataService: jest.Mocked<LocationSizeOverviewDataService>;
    let locationSizeOverviewService: jest.Mocked<LocationSizeOverviewService>;
    let router: jest.Mocked<Router>;
    let datePipe: DatePipe;

    beforeEach(() => {
        locationSizeOverviewDataService = {
            getSelectedPeriod: jest.fn(() => of(new Date())),
            getCurrentKpiStatusList: jest.fn(() => of([])),
            getKpisRefresh: jest.fn(() => of(void 0)),
            setCurrentKpiStatusList: jest.fn()
        } as any;

        locationSizeOverviewService = {
            getKpiInfo: jest.fn(() => of({ body: { totalSqm: 0, warnings: [] } }))
        } as any;

        router = {
            getCurrentNavigation: jest.fn(() => ({
                extras: { state: { period: new Date() } }
            }))
        } as any;

        datePipe = new DatePipe('en-US');

        TestBed.configureTestingModule({
            imports: [LocationSizeOverviewInteractiveKpisComponent, UnitConversionPipe, UnitSymbolPipe],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationSizeOverviewDataService, useValue: locationSizeOverviewDataService },
                { provide: LocationSizeOverviewService, useValue: locationSizeOverviewService },
                { provide: Router, useValue: router },
                { provide: DatePipe, useValue: datePipe },
                UnitConversionPipe,
                LocationSizeDataMappingService,
                HelperService
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewInteractiveKpisComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should get KPI info on init', () => {
        jest.clearAllMocks();
        component.ngOnInit();
        fixture.detectChanges();
        expect(locationSizeOverviewService.getKpiInfo).toHaveBeenCalledWith({
            effectiveDate: datePipe.transform(new Date(), 'dd/MM/yyyy')
        });
        expect(component.kpiInfo).toEqual({ totalSqm: 0, warnings: [] });
    });

    describe('listenToKPIChanges', () => {
        it('should set allActiveLocationsKpi when KPI list is empty', () => {
            locationSizeOverviewDataService.getCurrentKpiStatusList.mockReturnValue(of([]));
            component.listenToKPIChanges();
            expect(component.selectedKPI).toBe(component.allActiveLocationsKpi);
        });

        it('should set noSqmKpi when NO_SQM filter is present', () => {
            locationSizeOverviewDataService.getCurrentKpiStatusList.mockReturnValue(of([LOCATION_SIZE_NO_SQM_KPI_FILTER]));
            component.listenToKPIChanges();
            expect(component.selectedKPI).toBe(component.noSqmKpi);
        });

        it('should set locationsWithWarningsKpi when WARNINGS filter is present', () => {
            locationSizeOverviewDataService.getCurrentKpiStatusList.mockReturnValue(of([LOCATION_SIZE_WARNINGS_KPI_FILTER]));
            component.listenToKPIChanges();
            expect(component.selectedKPI).toBe(component.locationsWithWarningsKpi);
        });

        it('should set selectedKPI to null when list has unknown values', () => {
            locationSizeOverviewDataService.getCurrentKpiStatusList.mockReturnValue(of(['UNKNOWN_FILTER']));
            component.listenToKPIChanges();
            expect(component.selectedKPI).toBeNull();
        });
    });

    it('should call getKpiInfo when period changes', () => {
        const newPeriod = new Date();
        locationSizeOverviewDataService.getSelectedPeriod.mockReturnValue(of(newPeriod));
        jest.spyOn(component, 'getKpiInfo');
        component.ngOnInit();
        fixture.detectChanges();
        expect(component.getKpiInfo).toHaveBeenCalled();
    });

    it('should clear and set table params for various KPI types', () => {
        jest.clearAllMocks();
        component.getLocationsWithWarnings();
        fixture.detectChanges();
        expect(locationSizeOverviewDataService.setCurrentKpiStatusList).toHaveBeenCalledWith([LOCATION_SIZE_WARNINGS_KPI_FILTER]);
        component.getLocationsWithNoSqm();
        fixture.detectChanges();
        expect(locationSizeOverviewDataService.setCurrentKpiStatusList).toHaveBeenCalledWith([LOCATION_SIZE_NO_SQM_KPI_FILTER]);
    });

    afterEach(() => {
        fixture.destroy();
    });
});
