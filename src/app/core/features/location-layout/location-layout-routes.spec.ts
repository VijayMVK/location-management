import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_LAYOUT_EDIT_ROLES, LOCATION_LAYOUT_ROLES } from 'app/shared/constants/user-types.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { IsLayoutDetailsValidPipe } from 'app/core/features/location-layout/pipes/is-layout-details-valid.pipe';
import { NoLayoutsSelectedPipe } from 'app/core/features/location-layout/pipes/no-layouts-selected.pipe';
import { LocationLayoutPermissionsService } from './services/location-layout-permissions.service';
import { LocationLayoutUtilsService } from './services/location-layout-utils.service';
import { LocationLayoutOverviewService } from './components/location-layout-overview/location-layout-overview.service';
import { LocationLayoutSpecificFiltersService } from './components/location-layout-overview/location-layout-specific-filters.service';
import { LocationLayoutEditViewService } from './components/location-layout-edit-view/location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from './components/location-layout-edit-view/location-layout-edit-view-data.service';
import { LocationLayoutPrintService } from './components/location-layout-edit-view/location-layout-print.service';
import { LocationLayoutEditViewComponent } from './components/location-layout-edit-view/location-layout-edit-view.component';
import { LocationLayoutOverviewComponent } from './components/location-layout-overview/location-layout-overview.component';
import { layoutEditViewPageGuard } from './guards/layout-edit-view-page.guard';
import { LOCATION_LAYOUT_ROUTES } from './location-layout-routes';

describe('LOCATION_LAYOUT_ROUTES', () => {
    const getRoute = (path: string) => {
        const route = LOCATION_LAYOUT_ROUTES.find(item => item.path === path);
        expect(route).toBeDefined();
        return route;
    };

    it('should define all expected route paths', () => {
        expect(LOCATION_LAYOUT_ROUTES).toHaveLength(3);
        expect(getRoute('overview')).toBeDefined();
        expect(getRoute('edit/:id')).toBeDefined();
        expect(getRoute('view/:id')).toBeDefined();
    });

    it('should define overview route metadata and guard', () => {
        const overviewRoute = getRoute('overview');

        expect(overviewRoute?.canActivate).toEqual([UserRouteAccessService]);
        expect(overviewRoute?.data).toEqual({
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout'
        });
    });

    it('should define edit route metadata and guards', () => {
        const editRoute = getRoute('edit/:id');

        expect(editRoute?.canActivate).toEqual([UserRouteAccessService, layoutEditViewPageGuard]);
        expect(editRoute?.data).toEqual({
            authorities: LOCATION_LAYOUT_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout',
            resourceType: RESOURCE_TYPE.LAYOUT
        });
    });

    it('should define view route metadata and guards', () => {
        const viewRoute = getRoute('view/:id');

        expect(viewRoute?.canActivate).toEqual([UserRouteAccessService, layoutEditViewPageGuard]);
        expect(viewRoute?.data).toEqual({
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout'
        });
    });

    it('should provide required layout pipes at route level', () => {
        const overviewRoute = getRoute('overview');
        const editRoute = getRoute('edit/:id');
        const viewRoute = getRoute('view/:id');

        const expectedProviders = [
            FileSizeConversionPipe,
            NoLayoutsSelectedPipe,
            IsArchiveVersionsNodeSelectedPipe,
            IsLayoutDetailsValidPipe,
            LocationLayoutPermissionsService,
            LocationLayoutUtilsService,
            LocationLayoutOverviewService,
            LocationLayoutSpecificFiltersService,
            LocationLayoutEditViewService,
            LocationLayoutEditViewDataService,
            LocationLayoutPrintService
        ];

        expect(overviewRoute?.providers).toEqual(expectedProviders);
        expect(editRoute?.providers).toEqual(expectedProviders);
        expect(viewRoute?.providers).toEqual(expectedProviders);
    });

    it('should lazy load LocationLayoutOverviewComponent', async () => {
        const overviewRoute = getRoute('overview');
        const loadedComponent = await (overviewRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationLayoutOverviewComponent);
    });

    it('should lazy load LocationLayoutEditViewComponent for edit route', async () => {
        const editRoute = getRoute('edit/:id');
        const loadedComponent = await (editRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationLayoutEditViewComponent);
    });

    it('should lazy load LocationLayoutEditViewComponent for view route', async () => {
        const viewRoute = getRoute('view/:id');
        const loadedComponent = await (viewRoute as any)?.loadComponent();

        expect(loadedComponent).toBe(LocationLayoutEditViewComponent);
    });
});
