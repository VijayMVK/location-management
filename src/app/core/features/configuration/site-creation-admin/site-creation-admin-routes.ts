import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { FEATURE_ACCESS_ROLES } from 'app/shared/constants/user-types.constants';

const SITE_CREATION_ADMIN_ROUTE_DATA = {
    authorities: FEATURE_ACCESS_ROLES,
    shouldHaveEveryAuthority: true,
    pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
    menuItem: 'configuration',
};

export const SITE_CREATION_ADMIN_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./components/process-definitions/process-definitions.component').then(c => c.ProcessDefinitionsComponent),
        data: SITE_CREATION_ADMIN_ROUTE_DATA,
        canActivate: [UserRouteAccessService],
    },
    {
        path: ':id',
        loadComponent: () =>
            import('./components/process-definition-editor/process-definition-editor.component').then(
                c => c.ProcessDefinitionEditorComponent,
            ),
        data: SITE_CREATION_ADMIN_ROUTE_DATA,
        canActivate: [UserRouteAccessService],
    },
];
