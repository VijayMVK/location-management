import { Routes } from '@angular/router';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { BackOfficeDataService } from './back-office/services/back-office-data.service';
import { BackOfficeService } from './back-office/services/back-office.service';
import { BranchDataService } from './branch/services/branch-data.service';
import { BranchLockService } from './branch/services/branch-lock.service';
import { BranchService } from './branch/services/branch.service';
import { CitiesDataService } from './cities/services/cities-data.service';
import { CitiesLockService } from './cities/services/cities-lock.service';
import { CitiesService } from './cities/services/cities.service';
import { CountriesDataService } from './countries/services/countries-data.service';
import { LocationBrandDataService } from './location-brands/services/location-brand-data.service';
import { LocationBrandService } from './location-brands/services/location-brand.service';
import { OperationsDataService } from './operations/services/operations-data.service';
import { OperationsService } from './operations/services/operations.service';
import { TransitLocationsDataService } from './transit-locations/services/transit-locations-data.service';
import { TransitLocationsFormService } from './transit-locations/services/transit-locations-form.service';
import { TransitLocationsService } from './transit-locations/services/transit-locations.service';
import { UserGuideDataService } from './user-guide/services/user-guide-data.service';
import { UserGuideMainPageService } from './user-guide/services/user-guide-main-page.service';

export const CONFIGURATION_ROUTES: Routes = [
    {
        path: 'branch',
        loadChildren: () => import('./branch/branch-routes').then(r => r.BRANCH_ROUTES),
        providers: [BranchLockService, BranchDataService, BranchService]
    },
    {
        path: 'back-office',
        loadChildren: () => import('app/core/features/configuration/back-office/back-office-routes').then(r => r.BACK_OFFICE_ROUTES),
        providers: [BackOfficeDataService, BackOfficeService]
    },
    {
        path: 'cities',
        loadChildren: () => import('app/core/features/configuration/cities/cities-routes').then(r => r.CITIES_ROUTES),
        providers: [CitiesLockService, SelectionService, CitiesDataService, CitiesService]
    },
    {
        path: 'countries',
        loadChildren: () => import('app/core/features/configuration/countries/countries-routes').then(r => r.COUNTRIES_ROUTES),
        providers: [SelectionService, CountriesDataService]
    },
    {
        path: 'operations',
        loadChildren: () => import('app/core/features/configuration/operations/operations-routes').then(r => r.OPERATIONS_ROUTES),
        providers: [
            SelectionService,
            OperationsDataService,
            { provide: GenericDataService, useExisting: OperationsDataService },
            OperationsService
        ]
    },
    {
        path: 'transit-locations',
        loadChildren: () => import('./transit-locations/transit-locations-routes').then(r => r.TRANSIT_LOCATION_ROUTES),
        providers: [
            SelectionService,
            TransitLocationsDataService,
            { provide: GenericDataService, useExisting: TransitLocationsDataService },
            TransitLocationsService,
            TransitLocationsFormService
        ]
    },
    {
        path: 'location-brands',
        loadChildren: () => import('./location-brands/location-brands.routes').then(r => r.LOCATION_BRANDS_ROUTES),
        providers: [
                        SelectionService,
                        LocationBrandDataService,
                        { provide: GenericDataService, useExisting: LocationBrandDataService },
                        LocationBrandService
        ],
    },
    {
        path: 'feature-flags',
        loadChildren: () => import('./feature-flags').then(r => r.FEATURE_FLAGS_ROUTES),
    },
    {
        path: 'site-creation-admin',
        loadChildren: () => import('./site-creation-admin').then(r => r.SITE_CREATION_ADMIN_ROUTES),
    },
    {
        path: 'user-guides',
        loadChildren: () => import('app/core/features/configuration/user-guide/user-guide.routes').then(r => r.USER_GUIDE_ROUTES),
        providers: [UserGuideMainPageService, UserGuideDataService]
    }
];
