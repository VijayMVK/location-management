import { CITIES_ROUTES } from './cities-routes';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { Type } from '@angular/core';
import { CitiesConfigurationComponent } from './components/cities-configuration.component';

describe('CITIES_ROUTES', () => {
  it('should have one route', () => {
    expect(CITIES_ROUTES.length).toBe(1);
  });

  it('should define the base route with correct settings', async () => {
    const route = CITIES_ROUTES[0];
    expect(route.path).toBe('');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<CitiesConfigurationComponent>;
    expect(component.name).toEqual('CitiesConfigurationComponent');

    expect(route.data).toBeDefined();
    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });
});