import { Routes } from '@angular/router';
import { DownloadableReportsNotificationGuard } from './guards/downloadable-reports-notification.guard';
import { EmptySelfServicePageGuard } from './guards/empty-self-service-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { SelfServicePermissionsService } from './services/self-service-permissions.service';
import { DownloadableReportsDataService } from './services/downloadable-reports-data.service';
import { ReportingDataService } from './services/reporting-data.service';
import { ReportingService } from './services/reporting.service';
import { SsrRequestParamsService } from './services/ssr-request-params.service';
import { OrganicGrowthOverviewService } from '../organic-growth/services/organic-growth-overview.service';

export const SELF_SERVICE_REPORTING_ROUTES: Routes = [
    {
        path: '',
        providers: [
            SelfServicePermissionsService,
            DownloadableReportsDataService,
            ReportingDataService,
            ReportingService,
            SsrRequestParamsService,
            OrganicGrowthOverviewService
        ],
        loadComponent: () => import('./components/self-service-reporting.component').then(c => c.SelfServiceReportingComponent),
        children: [
            {
                path: 'reporting',
                loadComponent: () => import('./components/reporting/reporting.component').then(c => c.ReportingComponent),
                data: {
                    pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
                },
                canDeactivate: [EmptySelfServicePageGuard]
            },
            {
                path: 'downloadable-reports',
                data: {
                    pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
                },
                loadComponent: () => import('./components/downloadable-reports/downloadable-reports.component').then(c => c.DownloadableReportsComponent),
                canActivate: [DownloadableReportsNotificationGuard],
                canDeactivate: [EmptySelfServicePageGuard]
            },
            {
                path: '',
                redirectTo: 'reporting',
                pathMatch: 'full'
            }
        ]
    }
];