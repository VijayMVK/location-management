import { Component } from '@angular/core';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { CitiesActionsComponent } from './cities-actions/cities-actions.component';
import { CitiesTableComponent } from './cities-table/cities-table.component';

@Component({
    selector: 'jhi-cities-configuration',
    templateUrl: './cities-configuration.component.html',
    styleUrls: ['../../configuration-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, CitiesActionsComponent, CitiesTableComponent]
})
export class CitiesConfigurationComponent {
    LOCATION_SESSION_STORAGE = LOCATION_SESSION_STORAGE;
}















