import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { FEATURE_ACCESS_ROLES } from 'app/shared/constants/user-types.constants';

export const FEATURE_FLAGS_ROUTES: Routes = [
	{
		path: '',
		loadComponent: () => import('./feature-flags.component').then(c => c.FeatureFlagsComponent),
		data: {
			authorities: FEATURE_ACCESS_ROLES,
			shouldHaveEveryAuthority: true,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
		},
		canActivate: [UserRouteAccessService],
	},
];
