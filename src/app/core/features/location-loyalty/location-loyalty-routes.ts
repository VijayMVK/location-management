import { Routes } from "@angular/router";

export const LOCATION_LOYALTY_ROUTES: Routes = [
  {
    path: 'overview',
    loadComponent: () => import('./components/location-loyalty-overview/location-loyalty-overview.component').then(c => c.LocationLoyaltyOverviewComponent)
  }
];