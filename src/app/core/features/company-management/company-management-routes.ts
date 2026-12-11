import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { COMPANY_MANAGEMENT_ADD_EDIT_ROLES, COMPANY_MANAGEMENT_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { CompanyViewPageGuard } from './guards/company-view-page.guard';

export const COMPANY_MANAGEMENT_ROUTES: Routes = [
    {
        path: 'overview',
        loadComponent: () =>
            import('./components/company-management-overview/company-management-overview.component').then(c => c.CompanyManagementOverviewComponent),
        data: {
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'new',
        loadComponent: () =>
            import('./components/company-management-add-edit/company-management-add-edit.component').then(c => c.CompanyManagementAddEditComponent),
        data: {
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management',
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.COMPANY
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [unlockEntityGuard]
    },
    {
        path: 'edit/:id',
        loadComponent: () =>
            import('./components/company-management-add-edit/company-management-add-edit.component').then(c => c.CompanyManagementAddEditComponent),
        data: {
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management-add-edit',
            resourceType: RESOURCE_TYPE.COMPANY
        },
        canActivate: [UserRouteAccessService, lockEntityGuard],
        canDeactivate: [unlockEntityGuard]
    },
    {
        path: 'view/:id',
        loadComponent: () =>
            import('./components/company-management-view/company-management-view.component').then(c => c.CompanyManagementViewComponent),
        data: {
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management-view'
        },
        canActivate: [UserRouteAccessService, CompanyViewPageGuard]
    }
];
