import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { BranchDataService } from './services/branch-data.service';

export const BRANCH_ROUTES: Routes = [
	{
		path: '',
		loadComponent: () =>
			import('./components/branch-configuration.component').then(c => c.BranchConfigurationComponent),
		data: {
			authorities: CONFIGURATION_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
		},
		canActivate: [UserRouteAccessService],
		providers: [BranchDataService, { provide: GenericDataService, useExisting: BranchDataService }],
	},
];
