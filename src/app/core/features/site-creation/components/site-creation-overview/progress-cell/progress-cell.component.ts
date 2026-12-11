import { ChangeDetectionStrategy, Component, HostBinding, input, ViewEncapsulation } from '@angular/core';
import { DashboardProgressTagComponent } from '../dashboard-progress-tag/dashboard-progress-tag.component';
import { IProgressStep } from './progress-step.model';

@Component({
	selector: 'app-progress-cell',
	standalone: true,
	imports: [DashboardProgressTagComponent],
	templateUrl: './progress-cell.component.html',
	styleUrl: './progress-cell.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ProgressCellComponent {
	@HostBinding('class.progress-cell')
	readonly hostClass = true;
	readonly steps = input<IProgressStep[]>([]);
}
