import { Routes } from '@angular/router';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';

export const OPERATIONS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/operations-configuration.component').then(c => c.OperationsConfigurationComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'Overview',
        },
        canActivate: [UserRouteAccessService],
    },
    {
        path: 'new',
        loadComponent: () => import('./components/operations-add-edit/operations-add-edit.component').then(c => c.OperationsAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.OPERATION
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [unlockEntityGuard],
    },
    {
        path: 'edit/:id',
        loadComponent: () => import('./components/operations-add-edit/operations-add-edit.component').then(c => c.OperationsAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.OPERATION
        },
        canActivate: [UserRouteAccessService, lockEntityGuard],
        canDeactivate: [unlockEntityGuard],
    },
    {
        path: 'view/:id',
        loadComponent: () => import('./components/operations-view/operations-view.component').then(c => c.OperationsViewComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
        },
        canActivate: [UserRouteAccessService],
    }
];
