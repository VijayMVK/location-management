import { Route, Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { SITE_CREATION_EDIT_ROLES, SITE_CREATION_ROLES } from 'app/shared/constants/user-types.constants';
import type { SiteCreationEditModalComponent } from './components/site-creation-edit/site-creation-edit-modal.component';
import { SiteCreationEditService } from './components/site-creation-edit/site-creation-edit.service';
import { SITE_CREATION_WIZARD_STEP_ROUTES } from './components/site-creation-edit/wizard-step-routes';
import { siteCreationEditGuard } from './site-creation-edit.guard';

const editorModalRoute: Route = {
	loadComponent: () =>
		import('./components/site-creation-edit/site-creation-edit-modal.component').then(
			component => component.SiteCreationEditModalComponent,
		),
	data: {
		authorities: SITE_CREATION_EDIT_ROLES,
		pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
		menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
	},
	canActivate: [UserRouteAccessService],
	canDeactivate: [(component: SiteCreationEditModalComponent) => component.canDeactivate()],
	providers: [SiteCreationEditService],
	children: SITE_CREATION_WIZARD_STEP_ROUTES,
};

export const SITE_CREATION_ROUTES: Routes = [
	{
		path: 'overview',
		loadComponent: () =>
			import('./components/site-creation-overview/site-creation-overview.component').then(
				c => c.SiteCreationOverviewComponent,
			),
		data: {
			authorities: SITE_CREATION_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
		},
		canActivate: [UserRouteAccessService],
		children: [
			{ ...editorModalRoute, path: 'new' },
			{
				...editorModalRoute,
				path: 'edit/:id',
				canActivate: [UserRouteAccessService, siteCreationEditGuard],
			},
		],
	},
];
