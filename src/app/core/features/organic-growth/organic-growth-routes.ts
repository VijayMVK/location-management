import { Routes } from '@angular/router';
import { OrganicGrowthOverviewService } from './services/organic-growth-overview.service';
import { OrganicGrowthUtilsService } from './services/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from './services/organic-growth-permissions.service';

export const ORGANIC_GROWTH_ROUTES: Routes = [
    {
        path: 'overview',
        loadComponent: () =>
            import('./components/organic-growth-overview.component').then(c => c.OrganicGrowthOverviewComponent),
        providers: [
            OrganicGrowthOverviewService,
            OrganicGrowthUtilsService,
            OrganicGrowthPermissionsService
        ],
    }
];
