import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { FEATURE_ACCESS_ROLES } from 'app/shared/constants/user-types.constants';
import { ProcessDefinitionEditorComponent } from './components/process-definition-editor/process-definition-editor.component';
import { ProcessDefinitionsComponent } from './components/process-definitions/process-definitions.component';
import { SITE_CREATION_ADMIN_ROUTES } from './site-creation-admin-routes';

describe('SITE_CREATION_ADMIN_ROUTES', () => {
	const getRoute = (path: string) => {
		const route = SITE_CREATION_ADMIN_ROUTES.find(item => item.path === path);
		expect(route).toBeDefined();
		return route!;
	};

	const expectedData = {
		authorities: FEATURE_ACCESS_ROLES,
		shouldHaveEveryAuthority: true,
		pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
		menuItem: 'configuration',
	};

	it('should configure the list route', async () => {
		const route = getRoute('');

		expect(route).toMatchObject({
			data: expectedData,
			canActivate: [UserRouteAccessService],
		});
		expect(typeof route.loadComponent).toBe('function');
		expect(await route.loadComponent!()).toBe(ProcessDefinitionsComponent);
	});

	it('should configure the editor route', async () => {
		const route = getRoute(':id');

		expect(route).toMatchObject({
			data: expectedData,
			canActivate: [UserRouteAccessService],
		});
		expect(typeof route.loadComponent).toBe('function');
		expect(await route.loadComponent!()).toBe(ProcessDefinitionEditorComponent);
	});
});
