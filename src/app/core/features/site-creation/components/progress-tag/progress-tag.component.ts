import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from '@avolta-ag/ng-library/components/tag';
import { PROGRESS_STATUS_ICON, ProgressStatus, ProgressTagModel } from '.';

/** Renders the shared progress-tag markup and applies the existing lm-progress-tag styles. */
@Component({
	selector: 'app-progress-tag',
	standalone: true,
	imports: [Tag],
	template: `
		<av-tag
			class="lm-progress-tag"
			[class]="'lm-progress-tag--' + data().severity"
			[label]="data().label"
			[leftIcon]="icon()"
			type="solid"
			[toggleable]="false"
		/>
	`,
	host: { style: 'display: inline-flex;' },
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressTagComponent<TStatus extends string = ProgressStatus> {
	/** Label, severity and optional icon override for this tag. */
	readonly data = input.required<ProgressTagModel<TStatus>>();
	readonly icon = computed(() =>
		this.data().icon ?? PROGRESS_STATUS_ICON[this.data().severity as ProgressStatus] ?? null,
	);
}