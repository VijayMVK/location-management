import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostBinding, Input, ViewEncapsulation } from '@angular/core';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { ContextSummaryItem } from '.';

@Component({
	selector: 'app-context-summary',
	standalone: true,
	imports: [Tooltip, NgClass],
	templateUrl: './context-summary.component.html',
	styleUrl: './context-summary.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ContextSummaryComponent {
	@HostBinding('class') readonly hostClass = 'context-summary';

	@Input() title: string = 'Context Summary';
	@Input() containerClass?: string;
	@Input() items: ContextSummaryItem[] | null = [];
}
