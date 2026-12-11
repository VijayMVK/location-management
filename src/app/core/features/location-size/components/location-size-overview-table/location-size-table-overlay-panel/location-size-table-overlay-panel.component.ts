import { Component } from '@angular/core';
import { EXCLUDED_LOCATIONS_DESCRIPTION, INACTIVE_SHOPS_FILTERS } from 'app/shared/constants/location-management-messages.constants';

@Component({
    selector: 'jhi-location-size-table-overlay-panel',
    templateUrl: './location-size-table-overlay-panel.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true
})
export class LocationSizeTableOverlayPanelComponent {
    EXCLUDED_LOCATIONS_DESCRIPTION = EXCLUDED_LOCATIONS_DESCRIPTION;
    INACTIVE_SHOPS_FILTERS = INACTIVE_SHOPS_FILTERS;
    constructor() {}
}
