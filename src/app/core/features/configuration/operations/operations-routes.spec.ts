import { OPERATIONS_ROUTES } from './operations-routes';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { Type } from '@angular/core';
import { OperationsConfigurationComponent } from './components/operations-configuration.component';
import { OperationsAddEditComponent } from './components/operations-add-edit/operations-add-edit.component';
import { OperationsViewComponent } from './components/operations-view/operations-view.component';

describe('OPERATIONS_ROUTES', () => {
  test('should define the base route to load OperationsConfigurationComponent with correct data and canActivate guard', async () => {
    const route = OPERATIONS_ROUTES[0];
    expect(route.path).toBe('');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<OperationsConfigurationComponent>;
    expect(component.name).toEqual('OperationsConfigurationComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('Overview');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  test('should define the "new" route with OperationsAddEditComponent, correct data, and guards', async () => {
    const route = OPERATIONS_ROUTES[1];
    expect(route.path).toBe('new');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<OperationsAddEditComponent>;
    expect(component.name).toEqual('OperationsAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.OPERATION);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  test('should define the "edit/:id" route with correct guards and data', async () => {
    const route = OPERATIONS_ROUTES[2];
    expect(route.path).toBe('edit/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<OperationsAddEditComponent>;
    expect(component.name).toEqual('OperationsAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.OPERATION);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canActivate).toContain(lockEntityGuard);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  test('should define the "view/:id" route with OperationsViewComponent, correct data, and guard', async () => {
    const route = OPERATIONS_ROUTES[3];
    expect(route.path).toBe('view/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<OperationsViewComponent>;
    expect(component.name).toEqual('OperationsViewComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  test('should have four routes', () => {
    expect(OPERATIONS_ROUTES.length).toBe(4);
  });
});