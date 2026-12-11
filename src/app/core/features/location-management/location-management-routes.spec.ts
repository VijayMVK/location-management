import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_MANAGEMENT_ROLES } from 'app/shared/constants/user-types.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { LocationManagementAddEditComponent } from './components/location-management-add-edit/location-management-add-edit.component';
import { LocationManagementOverviewComponent } from './components/location-management-overview/location-management-overview.component';
import { LocationManagementViewComponent } from './components/location-management-view/location-management-view.component';
import { LocationViewEditPageGuard } from './guards/location-view-edit-page.guard';
import { LOCATION_MANAGEMENT_ROUTES } from './location-management-routes';
import { LocationManagementOverviewDataService } from './services/location-management-overview-data.service';
import { siteCreationFeatureGuard } from '../site-creation/site-creation-feature.guard';

describe('LOCATION_MANAGEMENT_ROUTES', () => {
    const getRoute = (path: string) => {
        const route = LOCATION_MANAGEMENT_ROUTES.find(item => item.path === path);
        expect(route).toBeDefined();
        return route;
    };

    it('should define all expected route paths', () => {
        expect(LOCATION_MANAGEMENT_ROUTES).toHaveLength(6);
        expect(getRoute('overview')).toBeDefined();
        expect(getRoute('new')).toBeDefined();
        expect(getRoute('edit/:id')).toBeDefined();
        expect(getRoute('view/:id')).toBeDefined();
        expect(getRoute('site-creation')).toBeDefined();
        expect(getRoute('locations/overview')).toBeDefined();
    });

    it('should define overview route metadata and guard', () => {
        const overviewRoute = getRoute('overview');

        expect(overviewRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(overviewRoute?.providers).toEqual([
            LocationManagementOverviewDataService,
            { provide: GenericDataService, useExisting: LocationManagementOverviewDataService }
        ]);
        expect(overviewRoute?.data).toEqual({
            authorities: LOCATION_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
            animation: 'Overview'
        });
    });

    it('should define new route metadata and guards', () => {
        const newRoute = getRoute('new');

        expect(newRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(newRoute?.canDeactivate).toEqual([unlockEntityGuard]);
        expect(newRoute?.data).toEqual({
            authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.LOCATION
        });
    });

    it('should define edit route metadata and guards', () => {
        const editRoute = getRoute('edit/:id');

        expect(editRoute?.canActivate).toEqual([UserRouteAccessService, LocationViewEditPageGuard, lockEntityGuard]);
        expect(editRoute?.canDeactivate).toEqual([unlockEntityGuard]);
        expect(editRoute?.data).toEqual({
            authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT,
            resourceType: RESOURCE_TYPE.LOCATION
        });
    });

    it('should define view route metadata and guards', () => {
        const viewRoute = getRoute('view/:id');

        expect(viewRoute?.canActivate).toEqual([UserRouteAccessService, LocationViewEditPageGuard]);
        expect(viewRoute?.data).toEqual({
            authorities: LOCATION_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT
        });
    });

    it('guards the Site Creation route and its children with the feature flag', () => {
        expect(getRoute('site-creation')?.canActivate).toEqual([UserRouteAccessService, siteCreationFeatureGuard]);
    });

    it('should define redirect from locations/overview to overview', () => {
        const redirectRoute = getRoute('locations/overview');

        expect(redirectRoute?.redirectTo).toBe('overview');
        expect(redirectRoute?.pathMatch).toBe('full');
    });

    it('should lazy load LocationManagementOverviewComponent', async () => {
        const overviewRoute = getRoute('overview');
        const loadedComponent = await (overviewRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationManagementOverviewComponent);
    });

    it('should lazy load LocationManagementAddEditComponent for new route', async () => {
        const newRoute = getRoute('new');
        const loadedComponent = await (newRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationManagementAddEditComponent);
    });

    it('should lazy load LocationManagementAddEditComponent for edit route', async () => {
        const editRoute = getRoute('edit/:id');
        const loadedComponent = await (editRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationManagementAddEditComponent);
    });

    it('should lazy load LocationManagementViewComponent', async () => {
        const viewRoute = getRoute('view/:id');
        const loadedComponent = await (viewRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationManagementViewComponent);
    });
});
