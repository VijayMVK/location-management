import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { CitiesDataService } from './services/cities-data.service';

export const CITIES_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/cities-configuration.component').then(c => c.CitiesConfigurationComponent),
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
        },
        canActivate: [UserRouteAccessService],
        providers: [CitiesDataService, { provide: GenericDataService, useExisting: CitiesDataService }]
    }
];