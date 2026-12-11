import { Routes } from '@angular/router';
import { FEATURE_ACCESS_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';

export const USER_GUIDE_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/user-guide-main-page.component').then(c => c.UserGuideMainPageComponent),
        data: {
            authorities: FEATURE_ACCESS_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION
        },
        canActivate: [UserRouteAccessService],
    }
];

