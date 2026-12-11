import {
	ChangeDetectionStrategy,
	Component,
	computed,
	EventEmitter,
	input,
	Output,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { TabItem, Tabs } from '@avolta-ag/ng-library/components/tabs';
import { RequestListFilter } from './site-creation-dashboard-summary/site-creation-dashboard-summary.model';

/** Shown until the summary arrives. Counts stay hidden. */
const REQUEST_LIST_TABS: ReadonlyArray<RequestListFilter> = [
	{ id: 'all-fill', label: 'All', count: null },
	{ id: 'overview-fill', label: 'Active', count: null },
	{ id: 'details-fill', label: 'Pending approval', count: null },
	{ id: 'blocked-fill', label: 'Blocked', count: null },
	{ id: 'completed-fill', label: 'Completed', count: null },
	{ id: 'rejected-fill', label: 'Rejected', count: null },
];

@Component({
	selector: 'app-site-creation-operational-tabs',
	standalone: true,
	imports: [Tabs, TabItem],
	templateUrl: './site-creation-operational-tabs.component.html',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationOperationalTabsComponent {
	@Output() readonly selectedTabChange = new EventEmitter<string>();
	/** Parent-owned selection, including the tab highlighted by a summary tile. */
	readonly selected = input<string | null>(null);
	/** Tile counts for the filters beside Settings. All uses the KPI total. */
	readonly filters = input<RequestListFilter[] | null>(null);
	readonly selectedTab = signal<string | null>('all-fill');
	readonly tabs = computed(() => this.filters() ?? REQUEST_LIST_TABS);
	/** Parent selection wins so a summary tile can move the underline without a click. */
	readonly highlightedId = computed(() => this.selected() ?? this.selectedTab());

	selectTab(tabId: string | null): void {
		if (!tabId || tabId === this.highlightedId()) {
			return;
		}
		this.selectedTab.set(tabId);
		this.selectedTabChange.emit(tabId);
	}

	tabLabel(tab: RequestListFilter): string {
		return tab.count === null ? tab.label : `${tab.label} (${tab.count})`;
	}
}
