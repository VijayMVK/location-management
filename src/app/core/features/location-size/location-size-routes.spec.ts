import { LOCATION_SIZE_ROUTES } from "./location-size-routes";
import { LOCATION_SIZE_ROLES } from 'app/shared/constants/user-types.constants';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LocationSizeOverviewPageGuard } from './guards/location-size-overview-page.guard';
import { EditPeriodValidatorService } from './services/edit-period-validator.service';
import { LocationSizeDataMappingService } from './services/location-size-data-mapping.service';
import { LocationSizeOverviewEditableInputService } from './services/location-size-overview-editable-input.service';
import { LocationSizeOverviewMassUpdateDialogService } from './services/location-size-overview-mass-update-dialog.service';
import { LocationSizeOverviewService } from './services/location-size-overview.service';
import { LocationSizePanelService } from './services/location-size-panel.service';
import { LocationSizePermissionsService } from './services/location-size-permissions.service';
import { LocationSizeSpecificFiltersService } from './services/location-size-specific-filters.service';
import { MandatoryForDraftService } from './services/mandatory-for-draft.service';


describe('LOCATION_SIZE_ROUTES', () => {
  it('should contain the correct redirect route', () => {
    const redirectRoute = LOCATION_SIZE_ROUTES.find(r => r.path === 'location-size/overview');
    expect(redirectRoute).toBeDefined();
    expect(redirectRoute?.redirectTo).toBe('overview');
    expect(redirectRoute?.pathMatch).toBe('full');
  });

  it('should contain the correct overview route with proper configuration', async () => {
    const overviewRoute = LOCATION_SIZE_ROUTES.find(r => r.path === 'overview');

    expect(overviewRoute).toBeDefined();

    expect(overviewRoute?.data?.authorities).toBe(LOCATION_SIZE_ROLES);
    expect(overviewRoute?.data?.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_SIZE);
    expect(overviewRoute?.canActivate).toContain(UserRouteAccessService);
    expect(overviewRoute?.canDeactivate).toContain(LocationSizeOverviewPageGuard);

    expect(overviewRoute?.providers).toEqual([
      EditPeriodValidatorService,
      LocationSizeDataMappingService,
      LocationSizeOverviewEditableInputService,
      LocationSizeOverviewMassUpdateDialogService,
      LocationSizeOverviewService,
      LocationSizePanelService,
      LocationSizePermissionsService,
      LocationSizeSpecificFiltersService,
      MandatoryForDraftService,
    ]);
  });
});