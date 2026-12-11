import {ComponentFixture, TestBed} from '@angular/core/testing';
import {of, Subject} from 'rxjs';
import {
  LocationManagementOverviewInteractiveKpisComponent
} from './location-management-overview-interactive-kpis.component';
import {ILocationKPI} from 'app/shared/models/location-kpi.model';
import { LocationManagementOverviewService } from 'app/core/features/location-management/services/location-management-overview.service';
import { LocationManagementOverviewDataService } from 'app/core/features/location-management/services/location-management-overview-data.service';
import { WARNINGS_KPI_FILTER } from 'app/shared/constants/location-management-overview-kpis-constants';

describe('LocationManagementOverviewInteractiveKpisComponent', () => {
    let component: LocationManagementOverviewInteractiveKpisComponent;
    let fixture: ComponentFixture<LocationManagementOverviewInteractiveKpisComponent>;
    let overviewServiceMock: any;
    let dataServiceMock: any;


    const mockKpiInfo: ILocationKPI = {
        totalLocations: 10,
        submittedRequests: 2,
        draftRequests: 1,
        pendingApproval: 3,
        expiredRequests: 6,
        locationsWithSizeWarnings: 7
    };

    beforeEach(() => {
        overviewServiceMock = {
            getKpiInfo: jest.fn().mockReturnValue(of({ body: mockKpiInfo }))
        };

        dataServiceMock = {
            getCurrentKpiStatusList: jest.fn().mockReturnValue(new Subject()),
            setCurrentKpiStatusList: jest.fn()
        };

        TestBed.configureTestingModule({
            imports: [LocationManagementOverviewInteractiveKpisComponent],
            providers: [
                { provide: LocationManagementOverviewService, useValue: overviewServiceMock },
                { provide: LocationManagementOverviewDataService, useValue: dataServiceMock }
            ]
        });

        fixture = TestBed.createComponent(LocationManagementOverviewInteractiveKpisComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call getKpiInfo on ngOnInit and set kpiInfo', () => {
        const spy = jest.spyOn(component as any, 'getKpiInfo');

        component.ngOnInit();

        expect(spy).toHaveBeenCalled();
        expect(component.kpiInfo).toEqual(mockKpiInfo);
    });

    it('should listen to KPI changes and set selectedKPI to warnings key when warnings are present', () => {
        const subject = new Subject<any>();
        dataServiceMock.getCurrentKpiStatusList.mockReturnValue(subject);

        component.ngOnInit();

        subject.next([WARNINGS_KPI_FILTER]);
        expect(component.selectedKPI).toBe('locationsWithWarningsKpi');

        subject.next(['submitted']);
        expect(component.selectedKPI).toEqual(['submitted']);
    });

    it('getLocationsWithWarnings should call getKpiInfo and set table params', () => {
        const spy = jest.spyOn(component as any, 'getKpiInfo');
        component.getLocationsWithWarnings();
        expect(spy).toHaveBeenCalled();
        expect(dataServiceMock.setCurrentKpiStatusList).toHaveBeenCalledWith([WARNINGS_KPI_FILTER]);
    });

    it('getLocationsByKpiStatus should call getKpiInfo and set table params with status list', () => {
        const spy = jest.spyOn(component as any, 'getKpiInfo');
        const statusList = ['submitted', 'draft'];
        component.getLocationsByKpiStatus(statusList);
        expect(spy).toHaveBeenCalled();
        expect(dataServiceMock.setCurrentKpiStatusList).toHaveBeenCalledWith(statusList);
    });
})
