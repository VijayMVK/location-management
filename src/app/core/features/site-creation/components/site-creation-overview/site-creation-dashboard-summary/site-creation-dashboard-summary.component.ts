import {
	ChangeDetectionStrategy,
	Component,
	HostBinding,
	input,
	output,
	ViewEncapsulation,
} from '@angular/core';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Kpi, KpiItem } from '@avolta-ag/ng-library/components/kpi';
import { Loader } from '@avolta-ag/ng-library/components/loader';
import { DashboardSummaryView } from './site-creation-dashboard-summary.model';

@Component({
	selector: 'app-site-creation-dashboard-summary',
	standalone: true,
	imports: [Alert, Button, Loader, Kpi, KpiItem],
	templateUrl: './site-creation-dashboard-summary.component.html',
	styleUrl: './site-creation-dashboard-summary.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationDashboardSummaryComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-dashboard-summary';

	readonly summary = input<DashboardSummaryView | null>(null);
	readonly loading = input(false);
	readonly error = input(false);

	readonly retry = output<void>();
}
