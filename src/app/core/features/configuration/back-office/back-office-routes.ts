import { Routes } from "@angular/router";
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { BackOfficeDataService } from "./services/back-office-data.service";
import { GenericDataService } from "app/shared/services/generic-data-service";

export const BACK_OFFICE_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/back-office-configuration.component').then(c => c.BackOfficeConfigurationComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'Overview',
        },
        canActivate: [UserRouteAccessService],
        providers: [BackOfficeDataService, { provide: GenericDataService, useExisting: BackOfficeDataService }],
    },
    {
        path: 'new',
        loadComponent: () => import('./components/back-office-add-edit/back-office-add-edit.component').then(c => c.BackOfficeAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.BACK_OFFICE
        },
        canDeactivate: [unlockEntityGuard],
        canActivate: [UserRouteAccessService],
    },
    {
        path: 'edit/:id',
        loadComponent: () => import('./components/back-office-add-edit/back-office-add-edit.component').then(c => c.BackOfficeAddEditComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.BACK_OFFICE
        },
        canActivate: [UserRouteAccessService, lockEntityGuard],
        canDeactivate: [unlockEntityGuard],
    },
    {
        path: 'view/:id',
        loadComponent: () => import('./components/back-office-view/back-office-view.component').then(c => c.BackOfficeViewComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            animation: 'NewPage',
        },
        canActivate: [UserRouteAccessService],
    }
];