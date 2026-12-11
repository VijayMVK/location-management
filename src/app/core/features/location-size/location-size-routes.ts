import { Routes } from '@angular/router';
import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_SIZE_ROLES } from 'app/shared/constants/user-types.constants';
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

export const LOCATION_SIZE_ROUTES: Routes = [
	{
		path: 'location-size/overview',
		redirectTo: 'overview',
		pathMatch: 'full',
	},
	{
		path: 'overview',
		loadComponent: () =>
			import('./components/location-size-overview.component').then(
				c => c.LocationSizeOverviewComponent,
			),
		data: {
			authorities: LOCATION_SIZE_ROLES,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_SIZE,
		},
		canActivate: [UserRouteAccessService],
		canDeactivate: [LocationSizeOverviewPageGuard],
		providers: [
			EditPeriodValidatorService,
			LocationSizeDataMappingService,
			LocationSizeOverviewEditableInputService,
			LocationSizeOverviewMassUpdateDialogService,
			LocationSizeOverviewService,
			LocationSizePanelService,
			LocationSizePermissionsService,
			LocationSizeSpecificFiltersService,
			MandatoryForDraftService,
		],
	},
];
