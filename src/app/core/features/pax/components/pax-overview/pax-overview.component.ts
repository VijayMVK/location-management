import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { PaxOverviewSelectionComponent } from './pax-overview-selection/pax-overview-selection.component';
import { MatTabGroup, MatTab, MatTabContent } from '@angular/material/tabs';
import { PaxByTerminalComponent } from './pax-by-terminal/pax-by-terminal.component';
import { PaxByDestinationComponent } from './pax-by-destination/pax-by-destination.component';
import { PaxByDestinationByTerminalComponent } from './pax-by-destination-by-terminal/pax-by-destination-by-terminal.component';

@Component({
    selector: 'jhi-pax-overview',
    templateUrl: './pax-overview.component.html',
    styleUrls: ['../../pax-management.scss'],
    standalone: true,
    imports: [
        PaxOverviewSelectionComponent,
        MatTabGroup,
        MatTab,
        MatTabContent,
        PaxByTerminalComponent,
        PaxByDestinationComponent,
        PaxByDestinationByTerminalComponent
    ]
})
export class PaxOverviewComponent implements OnInit {
    @Output() viewConfiguration = new EventEmitter<IPaxOverviewSelection>();
    configuration: IPaxOverviewSelection;
    tabIndex: number;
    constructor() {}

    ngOnInit() {
        this.tabIndex = 0;
    }

    updateSelectedConfiguration(configuration: IPaxOverviewSelection): void {
        this.configuration = configuration;
    }

    emitConfiguration(configuration: IPaxOverviewSelection): void {
        this.viewConfiguration.emit(configuration);
    }
}
