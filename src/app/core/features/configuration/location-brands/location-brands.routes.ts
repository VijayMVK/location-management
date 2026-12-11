import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';

export const LOCATION_BRANDS_ROUTES: Routes = [{
    path: '',
    loadComponent: () =>
        import('./components/location-brands-main-page/location-brands-main-page.component').then(c => c.LocationBrandsMainPageComponent),
    data: {
        authorities: CONFIGURATION_ROLES,
        pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
        menuItem: 'configuration',
    },
    canActivate: [UserRouteAccessService],
}];