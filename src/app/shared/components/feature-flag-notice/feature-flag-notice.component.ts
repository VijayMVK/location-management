import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	HostBinding,
	inject,
	input,
	OnInit,
	signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FeatureFlagsService } from 'app/shared/services';

export const DEFAULT_TOOLTIP = 'This module is feature-flagged';
export const ERROR_TOOLTIP = 'Failed to load feature flags, click to refresh';

@Component({
	selector: 'jhi-feature-flag-notice',
	templateUrl: './feature-flag-notice.component.html',
	styleUrls: ['./feature-flag-notice.component.scss'],
	standalone: true,
	imports: [MatButton, MatTooltip],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureFlagNoticeComponent implements OnInit {
	@HostBinding('class.feature-flag-notice') hostClass = true;
	necessaryFeatureFlags = input.required<string[]>();

	isHidden = signal<boolean>(false);
	tooltip = signal<string>(DEFAULT_TOOLTIP);
	loading = signal<boolean>(true);
	hasError = signal<boolean>(false);

	private readonly destroyRef = inject(DestroyRef);
	private readonly featureFlagsService = inject(FeatureFlagsService);

	ngOnInit(): void {
		const requiredFlags = this.necessaryFeatureFlags();
 		if (!requiredFlags?.length) {
			this.isHidden.set(true);
			this.loading.set(false);
			return;
		}

		this.loadFeatureFlags();
	}

	loadFeatureFlags(): void {
		this.featureFlagsService
			.fetchFeatureFlags()
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe({
				next: () => {
					this.loading.set(false);
					const hasActiveFeatures = this.featureFlagsService.hasActiveFeatures(
						this.necessaryFeatureFlags(),
					);
					this.isHidden.set(!hasActiveFeatures);
				},
				error: () => {
					this.loading.set(false);
					this.hasError.set(true);
					this.tooltip.set(ERROR_TOOLTIP);
				},
			});
	}
}
