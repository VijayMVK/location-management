import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	inject,
	Input,
	signal,
	ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PAX_BY_DESTINATION_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { delay, Subject } from 'rxjs';
import { PaxTabRibbonComponent } from '../pax-tab-ribbon/pax-tab-ribbon.component';
import { PaxByDestinationByTerminalGridComponent } from './pax-by-destination-by-terminal-grid/pax-by-destination-by-terminal-grid.component';

@Component({
	selector: 'jhi-pax-by-destination-by-terminal',
	templateUrl: './pax-by-destination-by-terminal.component.html',
	styleUrls: ['../../../pax-management.scss'],
	standalone: true,
	imports: [PaxTabRibbonComponent, PaxByDestinationByTerminalGridComponent],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaxByDestinationByTerminalComponent {
	@Input() configuration: IPaxOverviewSelection;
	@ViewChild('paxByDestinationByTerminalGrid')
	paxByDestinationByTerminalGrid?: PaxByDestinationByTerminalGridComponent;

	paxByDestinationByTerminal = PAX_BY_DESTINATION_BY_TERMINAL;
	period = signal<IPaxPeriod | null>(null);
	updateInProgress = signal(false);
	granularity = signal<any>(null);

	private readonly destroyRef = inject(DestroyRef);
	private readonly periodUpdates$ = new Subject<IPaxPeriod>();

	constructor() {
		this.periodUpdates$
			.pipe(delay(0), takeUntilDestroyed(this.destroyRef))
			.subscribe(nextPeriod => this.applyPeriodUpdate(nextPeriod));
	}

	updatePeriod(period: IPaxPeriod): void {
		this.updateInProgress.set(true);
		this.periodUpdates$.next(period);
	}

	updateGranularity(granularity): void {
		this.granularity.set(granularity);
	}

	refreshGrid(): void {
		this.paxByDestinationByTerminalGrid?.refreshGrid();
	}

	private applyPeriodUpdate(nextPeriod: IPaxPeriod): void {
		this.period.set(nextPeriod);
		this.updateInProgress.set(false);
	}
}
