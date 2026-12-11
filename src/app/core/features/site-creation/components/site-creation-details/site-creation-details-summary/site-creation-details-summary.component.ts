import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	input,
	ViewEncapsulation,
} from '@angular/core';
import { SiteCreationRowDTO } from '../../site-creation-overview/models';
import {
	OVERALL_STATUS_LABEL,
	OVERALL_STATUS_SEVERITY,
} from '../../site-creation-overview/site-creation-grid/constants';
import { OverallStatusSeverity } from '../../site-creation-overview/dashboard-progress-tag';
import { DashboardProgressTagComponent } from '../../site-creation-overview/dashboard-progress-tag/dashboard-progress-tag.component';

interface SummaryRow {
	label: string;
	value: string;
}

/**
 * Drill-in request overview: identity from GET …/overview, plus prior-stage
 * MANUAL_CODE_ENTRY details (e.g. Profit / Cost Centre CFIN) while SAP is active.
 */
@Component({
	selector: 'app-site-creation-details-summary',
	standalone: true,
	imports: [DashboardProgressTagComponent],
	templateUrl: './site-creation-details-summary.component.html',
	styleUrl: './site-creation-details-summary.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationDetailsSummaryComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-details-summary';

	readonly row = input<SiteCreationRowDTO | null>(null);
	readonly loading = input(false);
	readonly error = input(false);
	/** Rows from prior-stage APIs (e.g. CFIN Site Code while on SAP). */
	readonly priorStageRows = input<readonly SummaryRow[]>([]);

	readonly overallStatusTag = computed(() => {
		const status = this.row()?.overallStatus;
		if (!status) {
			return { label: '', severity: OverallStatusSeverity.GREY };
		}
		return {
			label: OVERALL_STATUS_LABEL[status] ?? String(status),
			severity: OVERALL_STATUS_SEVERITY[status] ?? OverallStatusSeverity.GREY,
		};
	});

	readonly identityRows = computed<SummaryRow[]>(() => {
		const data = this.row();
		if (!data) {
			return [];
		}
		return [
			{ label: 'Request ID', value: data.requestCode },
			{ label: 'Location name', value: data.globalName || '—' },
			{ label: 'Location type', value: data.locationType || '—' },
			{ label: 'Company', value: data.companyName || '—' },
			{ label: 'Region', value: data.region || '—' },
			{ label: 'Requester', value: data.requesterName || data.requesterEmail || '—' },
			{
				label: 'Created',
				value: data.createdAt ? data.createdAt.toISOString().slice(0, 10) : '—',
			},
		];
	});
}
