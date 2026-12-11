import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CompanyManagementOverviewInteractiveKpisComponent } from './company-management-overview-interactive-kpis.component';
import { CompanyManagementOverviewService } from '../../../services/company-management-overview.service';
import { CompanyManagementOverviewDataService } from '../../../services/company-management-overview-data.service';
import { CompanyKPI } from 'app/core/features/company-management/models/company-kpi.model';

describe('CompanyManagementOverviewInteractiveKpisComponent', () => {
    let component: CompanyManagementOverviewInteractiveKpisComponent;
    let fixture: ComponentFixture<CompanyManagementOverviewInteractiveKpisComponent>;
    let mockOverviewService: jest.Mocked<CompanyManagementOverviewService>;
    let mockDataService: jest.Mocked<CompanyManagementOverviewDataService>;

    const mockKPIResponse = {
        body: new CompanyKPI(10, 5, 3, 6)
    };

    const mockKPIList = ['PENDING', 'SUBMITTED'];

    beforeEach(async () => {
        mockOverviewService = {
            getKpiInfo: jest.fn().mockReturnValue(of(mockKPIResponse))
        } as unknown as jest.Mocked<CompanyManagementOverviewService>;

        mockDataService = {
            getCurrentKpiStatusList: jest.fn().mockReturnValue(of(mockKPIList)),
            setCurrentKpiStatusList: jest.fn()
        } as unknown as jest.Mocked<CompanyManagementOverviewDataService>;

        await TestBed.configureTestingModule({
            imports: [CompanyManagementOverviewInteractiveKpisComponent],
            providers: [
                { provide: CompanyManagementOverviewService, useValue: mockOverviewService },
                { provide: CompanyManagementOverviewDataService, useValue: mockDataService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(CompanyManagementOverviewInteractiveKpisComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call getKpiInfo and set kpiInfo on init', () => {
        expect(mockOverviewService.getKpiInfo).toHaveBeenCalled();
        expect(component.kpiInfo).toEqual(mockKPIResponse.body);
    });

    it('should subscribe to KPI status list on init and set selectedKPIList', () => {
        expect(mockDataService.getCurrentKpiStatusList).toHaveBeenCalled();
        expect(component.selectedKPIList).toEqual(mockKPIList);
    });

    it('getCompaniesByKpiStatus should refresh KPI info and update selected status list', () => {
        const newStatusList = ['DRAFT', 'SUBMITTED'];
        component.getCompaniesByKpiStatus(newStatusList);

        expect(mockOverviewService.getKpiInfo).toHaveBeenCalledTimes(2);
        expect(mockDataService.setCurrentKpiStatusList).toHaveBeenCalledWith(newStatusList);
    });
});
