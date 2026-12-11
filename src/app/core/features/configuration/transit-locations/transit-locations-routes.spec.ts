import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { TransitLocationsAddEditComponent } from './components/transit-locations-add-edit/transit-locations-add-edit.component';
import { TransitLocationsConfigurationComponent } from './components/transit-locations-configuration.component';
import { TransitLocationsViewComponent } from './components/transit-locations-view/transit-locations-view.component';
import { TRANSIT_LOCATION_ROUTES } from './transit-locations-routes';

describe('TRANSIT_LOCATION_ROUTES', () => {
    const getRoute = (path: string) => {
        const route = TRANSIT_LOCATION_ROUTES.find(item => item.path === path);
        expect(route).toBeDefined();
        return route;
    };

    it('should define expected routes', () => {
        expect(TRANSIT_LOCATION_ROUTES).toHaveLength(4);
        expect(getRoute('')).toBeDefined();
        expect(getRoute('new')).toBeDefined();
        expect(getRoute('edit/:id')).toBeDefined();
        expect(getRoute('view/:id')).toBeDefined();
    });

    it('should define root route metadata and guard', () => {
        const rootRoute = getRoute('');

        expect(rootRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(rootRoute?.data).toEqual({
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'Overview',
        });
    });

    it('should define new route metadata and guards', () => {
        const newRoute = getRoute('new');

        expect(newRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(newRoute?.canDeactivate).toEqual([unlockEntityGuard]);
        expect(newRoute?.data).toEqual({
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.TRANSIT_LOCATION
        });
    });

    it('should define edit route metadata and guards', () => {
        const editRoute = getRoute('edit/:id');

        expect(editRoute?.canActivate).toEqual([UserRouteAccessService, lockEntityGuard]);
        expect(editRoute?.canDeactivate).toEqual([unlockEntityGuard]);
        expect(editRoute?.data).toEqual({
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.TRANSIT_LOCATION
        });
    });

    it('should define view route metadata and guard', () => {
        const viewRoute = getRoute('view/:id');

        expect(viewRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(viewRoute?.data).toEqual({
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
        });
    });

    it('should lazy load TransitLocationsConfigurationComponent', async () => {
        const rootRoute = getRoute('');
        const loadedComponent = await (rootRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(TransitLocationsConfigurationComponent);
    });

    it('should lazy load TransitLocationsAddEditComponent for new route', async () => {
        const newRoute = getRoute('new');
        const loadedComponent = await (newRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(TransitLocationsAddEditComponent);
    });

    it('should lazy load TransitLocationsAddEditComponent for edit route', async () => {
        const editRoute = getRoute('edit/:id');
        const loadedComponent = await (editRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(TransitLocationsAddEditComponent);
    });

    it('should lazy load TransitLocationsViewComponent', async () => {
        const viewRoute = getRoute('view/:id');
        const loadedComponent = await (viewRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(TransitLocationsViewComponent);
    });
});