import { COUNTRIES_ROUTES } from './countries-routes';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { Type } from '@angular/core';
import { CountriesConfigurationComponent } from './components/countries-configuration.component';
import { CountriesAddEditComponent } from './components/countries-add-edit/countries-add-edit.component';
import { CountriesViewComponent } from './components/countries-view/countries-view.component';

describe('COUNTRIES_ROUTES', () => {
  test('should define the base route to load CountriesConfigurationComponent with correct data and canActivate guard', async () => {
    const route = COUNTRIES_ROUTES[0];
    expect(route.path).toBe('');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<CountriesConfigurationComponent>;
    expect(component.name).toEqual('CountriesConfigurationComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('Overview');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  test('should define the "new" route with CountriesAddEditComponent, correct data, and guards', async () => {
    const route = COUNTRIES_ROUTES[1];
    expect(route.path).toBe('new');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<CountriesAddEditComponent>;
    expect(component.name).toEqual('CountriesAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.COUNTRY);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  test('should define the "edit/:id" route with correct guards and data', async () => {
    const route = COUNTRIES_ROUTES[2];
    expect(route.path).toBe('edit/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<CountriesAddEditComponent>;
    expect(component.name).toEqual('CountriesAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.COUNTRY);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canActivate).toContain(lockEntityGuard);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  test('should define the "view/:id" route with CountriesViewComponent, correct data, and guard', async () => {
    const route = COUNTRIES_ROUTES[3];
    expect(route.path).toBe('view/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<CountriesViewComponent>;
    expect(component.name).toEqual('CountriesViewComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  test('should have four routes', () => {
    expect(COUNTRIES_ROUTES.length).toBe(4);
  });
});