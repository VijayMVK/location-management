import { Component, Input, ViewChild } from '@angular/core';
import { PAX_BY_DESTINATION } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxTabRibbonBaseComponent } from '../pax-tab-ribbon/pax-tab-ribbon-base/pax-tab-ribbon-base.component';
import { PaxByDestinationGridComponent } from './pax-by-destination-grid/pax-by-destination-grid.component';

@Component({
    selector: 'jhi-pax-by-destination',
    templateUrl: './pax-by-destination.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [PaxTabRibbonBaseComponent, PaxByDestinationGridComponent]
})
export class PaxByDestinationComponent {
    @Input() configuration: IPaxOverviewSelection;
    @ViewChild('paxByDestinationGrid') paxByDestinationGrid: PaxByDestinationGridComponent;

    paxByDestination = PAX_BY_DESTINATION;
    period: IPaxPeriod;
    updateInProgress: boolean;
    granularity: any;

    constructor() {}

    updatePeriod(period: IPaxPeriod): void {
        this.updateInProgress = true;
        setTimeout(() => {
            this.period = period;
            this.updateInProgress = false;
        });
    }

    updateGranularity(granularity): void {
        this.granularity = granularity;
    }

    refreshGrid(): void {
        this.paxByDestinationGrid.refreshGrid();
    }
}
