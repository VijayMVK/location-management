import { Component } from '@angular/core';
import { DISCREPANCIES_DESCRIPTION } from 'app/shared/constants/location-management-messages.constants';

@Component({
    selector: 'jhi-organic-growth-table-overlay-panel',
    templateUrl: './organic-growth-table-overlay-panel.component.html',
    styleUrls: ['../../../organic-growth.scss'],
    standalone: true
})
export class OrganicGrowthTableOverlayPanelComponent {
    DISCREPANCIES_DESCRIPTION = DISCREPANCIES_DESCRIPTION;

    constructor() {}
}