import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import {
	LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
	LOCATION_MANAGEMENT_ROLES,
	SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { LocationViewEditPageGuard } from './guards/location-view-edit-page.guard';
import { LocationManagementOverviewDataService } from './services/location-management-overview-data.service';
import { siteCreationFeatureGuard } from '../site-creation/site-creation-feature.guard';

export const LOCATION_MANAGEMENT_ROUTES: Routes = [
	{
		path: 'overview',
		loadComponent: () =>
			import('./components/location-management-overview/location-management-overview.component').then(
				c => c.LocationManagementOverviewComponent,
			),
		data: {
			authorities: LOCATION_MANAGEMENT_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
			animation: 'Overview',
		},
		providers: [
			LocationManagementOverviewDataService,
			{ provide: GenericDataService, useExisting: LocationManagementOverviewDataService },
		],
		canActivate: [UserRouteAccessService],
	},
	{
		path: 'new',
		loadComponent: () =>
			import('./components/location-management-add-edit/location-management-add-edit.component').then(
				c => c.LocationManagementAddEditComponent,
			),
		data: {
			authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
			animation: 'NewPage',
			resourceType: RESOURCE_TYPE.LOCATION,
		},
		canActivate: [UserRouteAccessService],
		canDeactivate: [unlockEntityGuard],
	},
	{
		path: 'edit/:id',
		loadComponent: () =>
			import('./components/location-management-add-edit/location-management-add-edit.component').then(
				c => c.LocationManagementAddEditComponent,
			),
		data: {
			authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
			resourceType: RESOURCE_TYPE.LOCATION,
		},
		canActivate: [UserRouteAccessService, LocationViewEditPageGuard, lockEntityGuard],
		canDeactivate: [unlockEntityGuard],
	},
	{
		path: 'view/:id',
		loadComponent: () =>
			import('./components/location-management-view/location-management-view.component').then(
				c => c.LocationManagementViewComponent,
			),
		data: {
			authorities: LOCATION_MANAGEMENT_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
		},
		canActivate: [UserRouteAccessService, LocationViewEditPageGuard],
	},
	{
		path: 'site-creation',
		loadChildren: () => import('app/core/features/site-creation').then(r => r.SITE_CREATION_ROUTES),
		data: {
			authorities: SITE_CREATION_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
		},
		canActivate: [UserRouteAccessService, siteCreationFeatureGuard],
		runGuardsAndResolvers: 'always',
	},
	{
		path: 'locations/overview',
		redirectTo: 'overview',
		pathMatch: 'full',
	},
];
