import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_LAYOUT_EDIT_ROLES, LOCATION_LAYOUT_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { IsLayoutDetailsValidPipe } from 'app/core/features/location-layout/pipes/is-layout-details-valid.pipe';
import { NoLayoutsSelectedPipe } from 'app/core/features/location-layout/pipes/no-layouts-selected.pipe';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';
import { layoutEditViewPageGuard } from './guards/layout-edit-view-page.guard';
import { LocationLayoutPermissionsService } from './services/location-layout-permissions.service';
import { LocationLayoutUtilsService } from './services/location-layout-utils.service';
import { LocationLayoutOverviewService } from './components/location-layout-overview/location-layout-overview.service';
import { LocationLayoutSpecificFiltersService } from './components/location-layout-overview/location-layout-specific-filters.service';
import { LocationLayoutEditViewService } from './components/location-layout-edit-view/location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from './components/location-layout-edit-view/location-layout-edit-view-data.service';
import { LocationLayoutPrintService } from './components/location-layout-edit-view/location-layout-print.service';

const LOCATION_LAYOUT_ROUTE_PROVIDERS = [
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

export const LOCATION_LAYOUT_ROUTES: Routes = [
    {
        path: 'overview',
        loadComponent: () =>
            import('./components/location-layout-overview/location-layout-overview.component').then(c => c.LocationLayoutOverviewComponent),
        data: {
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout'
        },
        canActivate: [UserRouteAccessService],
        providers: LOCATION_LAYOUT_ROUTE_PROVIDERS
    },
    {
        path: 'edit/:id',
        loadComponent: () =>
            import('./components/location-layout-edit-view/location-layout-edit-view.component').then(c => c.LocationLayoutEditViewComponent),
        data: {
            authorities: LOCATION_LAYOUT_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout',
            resourceType: RESOURCE_TYPE.LAYOUT
        },
        canActivate: [UserRouteAccessService, layoutEditViewPageGuard],
        providers: LOCATION_LAYOUT_ROUTE_PROVIDERS
    },
    {
        path: 'view/:id',
        loadComponent: () =>
            import('./components/location-layout-edit-view/location-layout-edit-view.component').then(c => c.LocationLayoutEditViewComponent),
        data: {
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            menuItem: 'location-layout'
        },
        canActivate: [UserRouteAccessService, layoutEditViewPageGuard],
        providers: LOCATION_LAYOUT_ROUTE_PROVIDERS
    }
];
