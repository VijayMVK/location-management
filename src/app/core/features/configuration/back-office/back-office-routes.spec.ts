import { BACK_OFFICE_ROUTES } from './back-office-routes';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { Type } from "@angular/core";
import { BackOfficeConfigurationComponent } from './components/back-office-configuration.component';
import { BackOfficeAddEditComponent } from './components/back-office-add-edit/back-office-add-edit.component';
import { BackOfficeViewComponent } from "./components/back-office-view/back-office-view.component";

describe('BACK_OFFICE_ROUTES', () => {
  it('should define the base route to load BackOfficeConfigurationComponent with correct data and canActivate guard', async () => {
    const route = BACK_OFFICE_ROUTES[0];

    expect(route.path).toBe('');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<BackOfficeConfigurationComponent>;
    expect(component.name).toEqual('BackOfficeConfigurationComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('Overview');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  it('should define the "new" route with BackOfficeAddEditComponent, correct data, and guards', async () => {
    const route = BACK_OFFICE_ROUTES[1];

    expect(route.path).toBe('new');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<BackOfficeAddEditComponent>;
    expect(component.name).toEqual('BackOfficeAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.BACK_OFFICE);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  it('should define the "edit/:id" route with correct guards and data', async () => {
    const route = BACK_OFFICE_ROUTES[2];

    expect(route.path).toBe('edit/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<BackOfficeAddEditComponent>;
    expect(component.name).toEqual('BackOfficeAddEditComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');
    expect(route?.data?.resourceType).toBe(RESOURCE_TYPE.BACK_OFFICE);

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canActivate).toContain(lockEntityGuard);
    expect(route.canDeactivate).toContain(unlockEntityGuard);
  });

  it('should define the "view/:id" route with BackOfficeViewComponent, correct data, and guard', async () => {
    const route = BACK_OFFICE_ROUTES[3];

    expect(route.path).toBe('view/:id');
    expect(typeof route.loadComponent).toBe('function');
    const component = await route.loadComponent() as Type<BackOfficeViewComponent>;
    expect(component.name).toEqual('BackOfficeViewComponent');

    expect(route?.data?.authorities).toBe(CONFIGURATION_ROLES);
    expect(route?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION);
    expect(route?.data?.animation).toBe('NewPage');

    expect(route.canActivate).toContain(UserRouteAccessService);
    expect(route.canDeactivate).toBeUndefined();
  });

  it('should have four routes', () => {
    expect(BACK_OFFICE_ROUTES.length).toBe(4);
  });

});