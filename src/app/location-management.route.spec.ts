import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { LocationLoyaltyPanelService } from 'app/core/features/location-loyalty/services/location-loyalty-panel.service';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS } from './core/features/location-management/location-management-lazy-route-providers';
import { locationManagementRoutes } from './location-management.route';

import { CompanyManagementActionsService } from 'app/core/features/company-management/services/company-management-actions.service';
import { CompanyManagementOverviewDataService } from 'app/core/features/company-management/services/company-management-overview-data.service';
import { CompanyManagementOverviewService } from 'app/core/features/company-management/services/company-management-overview.service';
import { LocationLayoutOverviewDataService } from 'app/core/features/location-layout/components/location-layout-overview/location-layout-overview-data.service';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { OrganicGrowthOverviewDataService } from 'app/core/features/organic-growth/services/organic-growth-overview-data.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';

import { LOCATION_MANAGEMENT_ROUTES } from 'app/core/features/location-management/location-management-routes';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import {
	LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
	SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { SITE_CREATION_ROUTES } from './core/features/site-creation';

describe('locationManagementRoutes', () => {
	const getRoute = (path: string) => {
		const route = locationManagementRoutes.find(item => item.path === path);
		expect(route).toBeDefined();
		return route;
	};

	const getSiteCreationRoute = () => {
		const route = LOCATION_MANAGEMENT_ROUTES.find(item => item.path === 'site-creation');
		expect(route).toBeDefined();
		return route;
	};

	it('should define all expected top-level route paths', () => {
		expect(locationManagementRoutes).toHaveLength(11);
		expect(getRoute('')).toBeDefined();
		expect(getRoute('companies')).toBeDefined();
		expect(getRoute('locations')).toBeDefined();
		expect(getRoute('location-size')).toBeDefined();
		expect(getRoute('pax')).toBeDefined();
		expect(getRoute('configuration')).toBeDefined();
		expect(getRoute('self-service')).toBeDefined();
		expect(getRoute('location-layout')).toBeDefined();
		expect(getRoute('organic-growth')).toBeDefined();
		expect(getRoute('loyalty')).toBeDefined();
		expect(getRoute('unauthorized')).toBeDefined();
	});

	it('should register lazy route providers for the locations path', () => {
		expect(getRoute('locations').providers).toEqual([...LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS]);
	});

	it('should define locations route metadata', () => {
		expect(getRoute('locations').data).toEqual({
			authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
		});
	});

	it('should lazy load location management child routes', async () => {
		const loadedRoutes = await (getRoute('locations') as any).loadChildren();
		expect(loadedRoutes).toBe(LOCATION_MANAGEMENT_ROUTES);
	});

	it('should define site creation as a location child route with metadata', () => {
        expect(getSiteCreationRoute()?.data).toEqual({
			authorities: SITE_CREATION_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
		});
	});

	it('should lazy load site creation child routes', async () => {
		const loadedRoutes = await (getSiteCreationRoute() as any).loadChildren();
		expect(loadedRoutes).toBe(SITE_CREATION_ROUTES);
	});

	it('should register expected providers on lazy routes', () => {
		expect(getRoute('companies').providers).toEqual([
			SelectionService,
			CompanyManagementOverviewService,
			CompanyManagementOverviewDataService,
			{ provide: GenericDataService, useExisting: CompanyManagementOverviewDataService },
			CompanyManagementActionsService,
		]);

		expect(getRoute('location-size').providers).toEqual([
			SelectionService,
			LocationSizeOverviewDataService,
			{ provide: GenericDataService, useExisting: LocationSizeOverviewDataService },
		]);

		expect(getRoute('location-layout').providers).toEqual([
			SelectionService,
			LocationLayoutOverviewDataService,
			{ provide: GenericDataService, useExisting: LocationLayoutOverviewDataService },
		]);

		expect(getRoute('organic-growth').providers).toEqual([
			SelectionService,
			OrganicGrowthOverviewDataService,
			OrganicGrowthPermissionsService,
			{ provide: GenericDataService, useExisting: OrganicGrowthOverviewDataService },
		]);
	});

	it('should register loyalty providers on loyalty route', () => {
		expect(getRoute('loyalty').providers).toEqual([
			LocationLoyaltyLockService,
			LocationLoyaltyDataService,
			{ provide: GenericDataService, useExisting: LocationLoyaltyDataService },
			LocationLoyaltyPanelService,
			LoyaltyOverviewService,
		]);
	});
});
