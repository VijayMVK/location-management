import { Component, EventEmitter, Input, Output } from '@angular/core';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxOverviewActionsComponent } from '../../pax-overview-actions/pax-overview-actions.component';
import { PaxOverviewPeriodSelectionComponent } from '../../pax-overview-period-selection/pax-overview-period-selection.component';

@Component({
	selector: 'jhi-pax-tab-ribbon-base',
	templateUrl: './pax-tab-ribbon-base.component.html',
	styleUrls: ['../../../../pax-management.scss'],
	host: {
		style: 'min-height: 56px;'
	},
	standalone: true,
	imports: [GeneralSearchComponent, PaxOverviewPeriodSelectionComponent, PaxOverviewActionsComponent],
})
export class PaxTabRibbonBaseComponent {
	@Input() configuration: IPaxOverviewSelection;
	@Input() paxDataType;

	@Output() periodUpdated: EventEmitter<IPaxPeriod> = new EventEmitter();
	@Output() granularityUpdated: EventEmitter<any> = new EventEmitter();
	@Output() gridRefreshed: EventEmitter<void> = new EventEmitter();

	LOCATION_SESSION_STORAGE = LOCATION_SESSION_STORAGE;

	period: IPaxPeriod;
	granularity: any;

	updatePeriod(period: IPaxPeriod): void {
		this.period = period;
		this.periodUpdated.emit(period);
	}

	updateGranularity(granularity: any): void {
		this.granularity = granularity;
		this.granularityUpdated.emit(granularity);
	}

	emitRefreshGrid(): void {
		this.gridRefreshed.emit();
	}
}
