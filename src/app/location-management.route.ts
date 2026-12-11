import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { COMPANY_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_LAYOUT_EDIT_ROLES, LOCATION_LAYOUT_ROLES, LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_SIZE_ROLES, LOYALTY_ROLES, ORGANIC_GROWTH_ROLES, PAX_ROLES, REPORT_ROLES } from 'app/shared/constants/user-types.constants';

import { UnauthorizedPageComponent } from 'app/core/components/unauthorized-page/unauthorized-page.component';
import { CompanyManagementActionsService } from 'app/core/features/company-management/services/company-management-actions.service';
import { CompanyManagementOverviewService } from 'app/core/features/company-management/services/company-management-overview.service';
import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { LocationLoyaltyPanelService } from 'app/core/features/location-loyalty/services/location-loyalty-panel.service';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { CompanyManagementOverviewDataService } from './core/features/company-management/services/company-management-overview-data.service';
import { LocationLayoutOverviewDataService } from './core/features/location-layout/components/location-layout-overview/location-layout-overview-data.service';
import { LocationLoyaltyGuard } from './core/features/location-loyalty/guards/location-loyalty.guard';
import { LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS } from './core/features/location-management/location-management-lazy-route-providers';
import { LocationSizeOverviewDataService } from './core/features/location-size/services/location-size-overview-data.service';
import { organicGrowthGuard } from './core/features/organic-growth/guards/organic-growth.guard';
import { OrganicGrowthOverviewDataService } from './core/features/organic-growth/services/organic-growth-overview-data.service';
import { OrganicGrowthPermissionsService } from './core/features/organic-growth/services/organic-growth-permissions.service';
import { PaxOverviewDataService } from './core/features/pax/services/pax-overview-data.service';
import { routeByAuthorityGuard } from './core/guards/route-by-authority.guard';
import { CONFIGURATION_ROLES } from './shared/constants/user-types.constants';


export const locationManagementRoutes: Routes = [
  {
    path: '',
    children: [],
    canActivate: [routeByAuthorityGuard]
  },
  {
    path: 'companies',
    loadChildren: () => import('app/core/features/company-management/company-management-routes').then(r => r.COMPANY_MANAGEMENT_ROUTES),
    data: {
      authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT
    },
    providers: [
      SelectionService,
      CompanyManagementOverviewService,
      CompanyManagementOverviewDataService,
      { provide: GenericDataService, useExisting: CompanyManagementOverviewDataService },
      CompanyManagementActionsService
    ]
  },
  {
    path: 'locations',
    loadChildren: () => import('app/core/features/location-management/location-management-routes').then(r => r.LOCATION_MANAGEMENT_ROUTES),
    data: {
      authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT
    },
    providers: [...LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS]
  },
  {
    path: 'location-size',
    loadChildren: () => import('app/core/features/location-size').then(r => r.LOCATION_SIZE_ROUTES),
    data: {
      authorities: LOCATION_SIZE_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_SIZE,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE
    },
    providers: [
      SelectionService,
      LocationSizeOverviewDataService,
      { provide: GenericDataService, useExisting: LocationSizeOverviewDataService }
    ]
  },
  {
    path: 'pax',
    loadChildren: () => import('app/core/features/pax').then(r => r.PAX_ROUTES),
    data: {
      authorities: PAX_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.PAX,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.PAX_MANAGEMENT
    },
    providers:[
      PaxOverviewDataService,
      { provide: GenericDataService, useExisting: PaxOverviewDataService }
    ]
  },
  {
    path: 'configuration',
    loadChildren: () => import('app/core/features/configuration/configuration-routes').then(r => r.CONFIGURATION_ROUTES),
    data: {
      authorities: CONFIGURATION_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION,
      animation: 'NewPage',
    },
  },
  {
    path: 'self-service',
    loadChildren: () => import('app/core/features/self-service-reporting/self-service-reporting-routes').then(r => r.SELF_SERVICE_REPORTING_ROUTES),
    data: {
      authorities: REPORT_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING
    },
    canActivate: [UserRouteAccessService]
  },
  {
    path: 'location-layout',
    loadChildren: () => import('app/core/features/location-layout/location-layout-routes').then(r => r.LOCATION_LAYOUT_ROUTES),
    data: {
      authorities: [...LOCATION_LAYOUT_ROLES, ...LOCATION_LAYOUT_EDIT_ROLES],
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT
    },
    canActivate: [UserRouteAccessService],
    providers: [SelectionService, LocationLayoutOverviewDataService, { provide: GenericDataService, useExisting: LocationLayoutOverviewDataService}]
  },
  {
    path: 'organic-growth',
    loadChildren: () => import('app/core/features/organic-growth').then(r => r.ORGANIC_GROWTH_ROUTES),
    data: {
      authorities: [...ORGANIC_GROWTH_ROLES],
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.ORGANIC_GROWTH,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH
    },
    canActivate: [organicGrowthGuard, UserRouteAccessService],
    providers: [
      SelectionService,
      OrganicGrowthOverviewDataService,
      OrganicGrowthPermissionsService,
      { provide: GenericDataService, useExisting: OrganicGrowthOverviewDataService }
    ]
  },
  {
    path: 'loyalty',
    data: {
      authorities: LOYALTY_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOYALTY,
      menuItem: LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY,
    },
    canActivate: [LocationLoyaltyGuard, UserRouteAccessService],
    loadChildren: () => import('app/core/features/location-loyalty/location-loyalty-routes').then(r => r.LOCATION_LOYALTY_ROUTES),
    providers: [
      LocationLoyaltyLockService,
      LocationLoyaltyDataService,
      { provide: GenericDataService, useExisting: LocationLoyaltyDataService},
      LocationLoyaltyPanelService,
      LoyaltyOverviewService,
    ]
  },
  {
    path: 'unauthorized',
    component: UnauthorizedPageComponent,
    data: {
      hideHeaderAndMenu: true,
    },
    canActivate: [UserRouteAccessService],
  },
];
