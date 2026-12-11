import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	input,
	ViewEncapsulation,
} from '@angular/core';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Loader } from '@avolta-ag/ng-library/components/loader';
import { Wizard, WizardStep } from '@avolta-ag/ng-library/components/wizard';
import { SiteCreationTimelineResponseDTO } from './models';
import { mapSiteCreationTimeline } from './site-creation-timeline.mapper';

@Component({
	selector: 'app-site-creation-timeline',
	standalone: true,
	imports: [Alert, Loader, Wizard, WizardStep],
	templateUrl: './site-creation-timeline.component.html',
	styleUrl: './site-creation-timeline.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationTimelineComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-timeline';

	readonly entries = input<SiteCreationTimelineResponseDTO | null>(null);
	readonly loading = input(false);
	readonly error = input(false);

	readonly items = computed(() => mapSiteCreationTimeline(this.entries()));
}
