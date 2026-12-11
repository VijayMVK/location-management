import { Component } from '@angular/core';
import { FeatureFlagNoticeComponent } from 'app/shared/components/feature-flag-notice';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { FEATURE_FLAG_COUNTRY_FLAGS_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { CountriesActionsComponent } from './countries-actions/countries-actions.component';
import { CountriesTableComponent } from './countries-table/countries-table.component';

@Component({
  selector: 'jhi-countries-configuration',
  templateUrl: './countries-configuration.component.html',
  styleUrls: ['../../configuration-management.scss'],
  standalone: true,
  imports: [
    GeneralSearchComponent,
    CountriesActionsComponent,
    CountriesTableComponent,
    FeatureFlagNoticeComponent
  ],
})
export class CountriesConfigurationComponent {
  LOCATION_SESSION_STORAGE = LOCATION_SESSION_STORAGE;
  FEATURE_FLAG_COUNTRY_FLAGS_FEATURE = FEATURE_FLAG_COUNTRY_FLAGS_FEATURE;
}
