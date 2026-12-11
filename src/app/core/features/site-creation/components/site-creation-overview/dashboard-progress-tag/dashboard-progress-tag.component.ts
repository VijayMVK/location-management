import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DASHBOARD_PROGRESS_STATUS_ICON, DashboardProgressTagModel } from '.';
import { ProgressTagComponent } from '../../progress-tag/progress-tag.component';

/** Extends the shared tag with dashboard-specific statuses, colours and icons. */
@Component({
	selector: 'app-dashboard-progress-tag',
	standalone: true,
	imports: [ProgressTagComponent],
	template: `
		<app-progress-tag [data]="tag()" />
	`,
	host: { style: 'display: inline-flex;' },
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardProgressTagComponent {
	/** Shared or dashboard-specific tag presentation data. */
	readonly data = input.required<DashboardProgressTagModel>();
	readonly tag = computed<DashboardProgressTagModel>(() => ({
		...this.data(),
		icon: this.data().icon ?? DASHBOARD_PROGRESS_STATUS_ICON[this.data().severity],
	}));
}
