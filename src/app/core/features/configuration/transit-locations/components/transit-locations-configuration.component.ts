import { Component } from '@angular/core';
import { TransitLocationsActionsComponent } from './transit-locations-actions/transit-locations-actions.component';
import { TransitLocationsTableComponent } from './transit-locations-table/transit-locations-table.component';
import { GeneralSearchComponent } from '../../../../../shared/components/general-search/general-search.component';

@Component({
    selector: 'jhi-transit-locations-configuration',
    templateUrl: './transit-locations-configuration.component.html',
    styleUrls: ['../../configuration-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, TransitLocationsActionsComponent, TransitLocationsTableComponent]
})
export class TransitLocationsConfigurationComponent {
}