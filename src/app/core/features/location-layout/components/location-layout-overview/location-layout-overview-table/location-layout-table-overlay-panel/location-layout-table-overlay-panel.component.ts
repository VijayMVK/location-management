import { Component } from '@angular/core';
import { EXCLUDED_LOCATIONS_DESCRIPTION, INACTIVE_SHOPS_FILTERS } from 'app/shared/constants/location-management-messages.constants';

@Component({
    selector: 'jhi-location-layout-table-overlay-panel',
    templateUrl: './location-layout-table-overlay-panel.component.html',
    styleUrls: ['../../../../location-layout.scss'],
    standalone: true
})
export class LocationLayoutTableOverlayPanelComponent {
    EXCLUDED_LOCATIONS_DESCRIPTION = EXCLUDED_LOCATIONS_DESCRIPTION;
    INACTIVE_SHOPS_FILTERS: string[] = INACTIVE_SHOPS_FILTERS;
    constructor() { }
}
