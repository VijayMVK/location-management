import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import {
	SITE_CREATION_EDIT_ROLES,
	SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { SITE_CREATION_ROUTES } from './site-creation-routes';
import { siteCreationEditGuard } from './site-creation-edit.guard';
import { SiteCreationEditModalComponent } from './components/site-creation-edit/site-creation-edit-modal.component';
import { SiteCreationEditService } from './components/site-creation-edit/site-creation-edit.service';
import { SITE_CREATION_WIZARD_STEP_ROUTES } from './components/site-creation-edit/wizard-step-routes';

describe('SITE_CREATION_ROUTES', () => {
	const getRoute = (path: string) => {
		const route = SITE_CREATION_ROUTES.find(item => item.path === path);
		expect(route).toBeDefined();
		return route;
	};

	it('should allow every Site Creation role to access the overview', () => {
		expect(getRoute('overview')).toMatchObject({
			data: {
				authorities: SITE_CREATION_ROLES,
				pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
				menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
			},
			canActivate: [UserRouteAccessService],
		});
	});

	it('should restrict modal routes under the overview to contributors and location supervisors or managers', async () => {
		const overview = getRoute('overview');
		for (const path of ['new', 'edit/:id']) {
			const route = overview.children.find(item => item.path === path);
			expect(route).toMatchObject({
				data: {
					authorities: SITE_CREATION_EDIT_ROLES,
				},
				canActivate:
					path === 'new' ? [UserRouteAccessService] : [UserRouteAccessService, siteCreationEditGuard],
			});
			expect(route.children).toBe(SITE_CREATION_WIZARD_STEP_ROUTES);
			expect(route.providers).toContain(SiteCreationEditService);
			expect(await route.loadComponent()).toBe(SiteCreationEditModalComponent);
		}
	});
});
