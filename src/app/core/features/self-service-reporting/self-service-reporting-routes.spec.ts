import { Type } from '@angular/core';
import { ReportingComponent } from './components/reporting/reporting.component';
import { EmptySelfServicePageGuard } from './guards/empty-self-service-page.guard';
import { DownloadableReportsNotificationGuard } from './guards/downloadable-reports-notification.guard';
import { SELF_SERVICE_REPORTING_ROUTES } from './self-service-reporting-routes';
import { DownloadableReportsComponent } from './components/downloadable-reports/downloadable-reports.component';
import { SelfServiceReportingComponent } from './components/self-service-reporting.component';
import { SelfServicePermissionsService } from './services/self-service-permissions.service';
import { DownloadableReportsDataService } from './services/downloadable-reports-data.service';
import { ReportingDataService } from './services/reporting-data.service';
import { ReportingService } from './services/reporting.service';
import { SsrRequestParamsService } from './services/ssr-request-params.service';
import { OrganicGrowthOverviewService } from '../organic-growth/services/organic-growth-overview.service';

describe('SELF_SERVICE_REPORTING_ROUTES', () => {
  const rootRoute = SELF_SERVICE_REPORTING_ROUTES.find(r => r.path === '');

  it('should have a root route that lazy loads SelfServiceReportingComponent and has children', async () => {
    expect(rootRoute).toBeDefined();
    expect(typeof rootRoute?.loadComponent).toBe('function');
    expect(Array.isArray(rootRoute?.children)).toBe(true);

    const component = await rootRoute?.loadComponent() as Type<SelfServiceReportingComponent>;
    expect(component.name).toEqual('SelfServiceReportingComponent');

  });

  it('should register all feature services as route-scoped providers', () => {
    expect(rootRoute?.providers).toEqual([
      SelfServicePermissionsService,
      DownloadableReportsDataService,
      ReportingDataService,
      ReportingService,
      SsrRequestParamsService,
      OrganicGrowthOverviewService
    ]);
  });

  it('should have a "reporting" child lazy loading ReportingComponent and using canDeactivate guard', async () => {
    const reportingChild = rootRoute?.children?.find(c => c.path === 'reporting');
    expect(reportingChild).toBeDefined();
    expect(typeof reportingChild?.loadComponent).toBe('function');
    const component = await reportingChild.loadComponent() as Type<ReportingComponent>;
    expect(component.name).toEqual('ReportingComponent');
    expect(reportingChild?.canDeactivate).toContain(EmptySelfServicePageGuard);
  });

  it('should have a "downloadable-reports" child lazy loading DownloadableReportsComponent and using guards', async () => {
    const downloadableReportsChild = rootRoute?.children?.find(c => c.path === 'downloadable-reports');
    expect(downloadableReportsChild).toBeDefined();
    expect(typeof downloadableReportsChild?.loadComponent).toBe('function');
    const component = await downloadableReportsChild.loadComponent() as Type<DownloadableReportsComponent>;
    expect(component.name).toEqual('DownloadableReportsComponent');
    expect(downloadableReportsChild?.canActivate).toContain(DownloadableReportsNotificationGuard);
    expect(downloadableReportsChild?.canDeactivate).toContain(EmptySelfServicePageGuard);
  });

  it('should have a default child route redirecting to "reporting"', () => {
    const defaultChild = rootRoute?.children?.find(c => c.path === '');
    expect(defaultChild).toBeDefined();
    expect(defaultChild?.redirectTo).toBe('reporting');
    expect(defaultChild?.pathMatch).toBe('full');
  });
});