import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';

export const TRANSIT_LOCATION_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./components/transit-locations-configuration.component').then(c => c.TransitLocationsConfigurationComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'Overview',
        },
        canActivate: [UserRouteAccessService],
    },
    {
        path: 'new',
        loadComponent: () =>
            import('./components/transit-locations-add-edit/transit-locations-add-edit.component').then(c => c.TransitLocationsAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.TRANSIT_LOCATION
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [unlockEntityGuard],
    },
    {
        path: 'edit/:id',
        loadComponent: () =>
            import('./components/transit-locations-add-edit/transit-locations-add-edit.component').then(c => c.TransitLocationsAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.TRANSIT_LOCATION
        },
        canActivate: [UserRouteAccessService, lockEntityGuard],
        canDeactivate: [unlockEntityGuard],
    },
    {
        path: 'view/:id',
        loadComponent: () =>
            import('./components/transit-locations-view/transit-locations-view.component').then(c => c.TransitLocationsViewComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
        },
        canActivate: [UserRouteAccessService],
    }
];
