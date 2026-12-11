import { Routes } from '@angular/router';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { EmptyPaxPageGuard } from './guards/empty-pax-page.guard';
import { PaxConfigurationService } from './services/pax-configuration.service';
import { PaxGridService } from './services/pax-grid.service';
import { PaxOverviewParamsService } from './services/pax-overview-params.service';
import { PaxOverviewService } from './services/pax-overview.service';
import { PaxPermissionsService } from './services/pax-permissions.service';

export const PAX_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/pax-management.component').then(c => c.PaxManagementComponent),
        providers: [PaxConfigurationService, PaxGridService, PaxOverviewParamsService, PaxOverviewService, PaxPermissionsService],
        children: [
            {
                path: 'overview',
                data: {
                    pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.PAX,
                },
                loadComponent: () => import('./components/pax-overview/pax-overview.component').then(c => c.PaxOverviewComponent),
                canDeactivate: [EmptyPaxPageGuard]
            },
            {
                path: 'configuration',
                data: {
                    pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.PAX,
                },
                loadComponent: () =>
                    import('./components/pax-configuration/pax-configuration.component').then(c => c.PaxConfigurationComponent),
                canDeactivate: [EmptyPaxPageGuard]
            },
            {
                path: '',
                redirectTo: 'overview',
                pathMatch: 'full'
            }
        ]
    }
];
