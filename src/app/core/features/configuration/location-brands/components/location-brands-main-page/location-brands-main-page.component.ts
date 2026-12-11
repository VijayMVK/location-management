import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { LocationBrandActionsComponent } from '../location-brand-actions/location-brand-actions.component';
import { LocationBrandOverviewTableComponent } from '../location-brand-overview-table/location-brand-overview-table.component';

@Component({
  selector: 'app-location-brands-main-page',
  standalone: true,
  imports: [
    GeneralSearchComponent,
    LocationBrandActionsComponent,
    LocationBrandOverviewTableComponent
  ],
  templateUrl: './location-brands-main-page.component.html',
  styleUrl: './location-brands-main-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationBrandsMainPageComponent {
  LOCATION_SESSION_STORAGE = LOCATION_SESSION_STORAGE;
}
