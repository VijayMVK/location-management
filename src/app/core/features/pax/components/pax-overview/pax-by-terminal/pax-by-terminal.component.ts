import { Component, Input, ViewChild } from '@angular/core';
import { PAX_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxByTerminalGridComponent } from './pax-by-terminal-grid/pax-by-terminal-grid.component';
import { PaxTabRibbonComponent } from '../pax-tab-ribbon/pax-tab-ribbon.component';

@Component({
    selector: 'jhi-pax-by-terminal',
    templateUrl: './pax-by-terminal.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [PaxTabRibbonComponent, PaxByTerminalGridComponent]
})
export class PaxByTerminalComponent {
    @Input() configuration: IPaxOverviewSelection;
    @ViewChild('paxByTerminalGrid') paxByTerminalGrid: PaxByTerminalGridComponent;

    paxByTerminal = PAX_BY_TERMINAL;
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
        this.paxByTerminalGrid?.refreshGrid();
    }
}
