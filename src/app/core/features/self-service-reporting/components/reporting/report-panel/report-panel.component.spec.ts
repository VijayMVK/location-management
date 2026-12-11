import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ReportPanelComponent } from './report-panel.component';
import { of, throwError } from 'rxjs';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { IReportConfiguration } from 'src/app/core/features/self-service-reporting/models/report-configuration.model';
import { AlertService } from 'app/core/services/alert.service';
import { SelfServiceReportingService } from 'app/core/services';
import { ReportingService } from 'app/core/features/self-service-reporting/services/reporting.service';
import { OrganicGrowthOverviewService } from 'app/core/features/organic-growth/services/organic-growth-overview.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ALERT_TIMEOUT } from 'app/core/components/alert/alert-config';

describe('ReportPanelComponent', () => {
    let component: ReportPanelComponent;
    let fixture: ComponentFixture<ReportPanelComponent>;
    let mockReportingService: any;
    let mockOrganicGrowthOverviewService: { getPeriods: jest.Mock };
    let mockAlertService: any;
    let mockRouter: { navigate: jest.Mock };
    let mockSelfServiceReportingService: { markHasPendingReports: jest.Mock };

    const panelData: IReportingRow = {
        reportType: 'test-type',
        reportName: 'test-report'
    } as IReportingRow;

    beforeEach(async () => {
        mockReportingService = {
            reportingConfiguration: jest.fn(),
            getSubRegions: jest.fn(() => of({ body: [] })),
            getFormSection: jest.fn(() => ({ fields: [] }))
        };

        mockOrganicGrowthOverviewService = {
            getPeriods: jest.fn(() => of([]))
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        mockRouter = {
            navigate: jest.fn()
        };

        mockSelfServiceReportingService = {
            markHasPendingReports: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [ReportPanelComponent, FontAwesomeModule, BrowserAnimationsModule],
            providers: [
                { provide: ReportingService, useValue: mockReportingService },
                { provide: OrganicGrowthOverviewService, useValue: mockOrganicGrowthOverviewService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: Router, useValue: mockRouter },
                { provide: SelfServiceReportingService, useValue: mockSelfServiceReportingService }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFileExcel);
        fixture = TestBed.createComponent(ReportPanelComponent);
        component = fixture.componentInstance;
        component.panelData = panelData;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update configuration with event data', () => {
        const mockConfig: IReportConfiguration = { reportName: 'example' } as unknown as IReportConfiguration;
        component.updateConfiguration({ configuration: mockConfig, isValid: true });

        expect(component['reportConfiguration']).toEqual(mockConfig);
        expect(component.isFormValid()).toBe(true);
    });

    it('should update configuration with null event', () => {
        component.updateConfiguration(null);

        expect(component['reportConfiguration']).toBeNull();
        expect(component.isFormValid()).toBe(false);
    });

    it('should show success alert and redirect to downloadable reports on successful download (status 200)', () => {
        jest.useFakeTimers();
        const mockConfig = { some: 'config' } as unknown as IReportConfiguration;
        component['reportConfiguration'] = mockConfig;
        mockReportingService.reportingConfiguration.mockReturnValue(of({ status: 200 }));

        component.download();
        jest.advanceTimersByTime(ALERT_TIMEOUT);

        expect(mockSelfServiceReportingService.markHasPendingReports).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalledWith(
            expect.any(String),
            null,
            null,
            'report-download-success'
        );
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/self-service/downloadable-reports']);
        jest.useRealTimers();
    });

    it('should call onError on failed download (non-200 status)', () => {
        mockReportingService.reportingConfiguration.mockReturnValue(of({ status: 500 }));

        const errorSpy = jest.spyOn(component as any, 'onError');
        component.download();

        expect(errorSpy).toHaveBeenCalledWith('Oops! We encountered an issue. Please try again later.');
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should call onError on request error', () => {
        const errorMessage = 'Server failure';
        mockReportingService.reportingConfiguration.mockReturnValue(throwError(() => ({ message: errorMessage })));

        const errorSpy = jest.spyOn(component as any, 'onError');
        component.download();

        expect(errorSpy).toHaveBeenCalledWith(errorMessage);
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should emit closed when close is called', () => {
        const spy = jest.spyOn(component.closed, 'emit');
        component.close();
        expect(spy).toHaveBeenCalledWith(true);
    });

    it('should call alertService.error in onError()', () => {
        component['onError']('test-error');
        expect(mockAlertService.error).toHaveBeenCalled();
    });
});
