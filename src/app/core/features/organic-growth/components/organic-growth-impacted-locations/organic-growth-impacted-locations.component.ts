import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
    IOrganicGrowthImpactedLocation,
    IOrganicGrowthImpactedLocationRow,
    IOrganicGrowthInclusionChange,
} from 'app/shared/models/organic-growth-general-info.model';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { TableModule } from 'primeng/table';

@Component({
	selector: 'jhi-organic-growth-impacted-locations',
	templateUrl: './organic-growth-impacted-locations.component.html',
	styleUrls: ['./organic-growth-impacted-locations.component.scss'],
	standalone: true,
	imports: [CommonModule, TableModule, MatTooltipModule, MatCheckboxModule, ScopePipe],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganicGrowthImpactedLocationsComponent {
	readonly locations = input.required<IOrganicGrowthImpactedLocation[]>();
	readonly includedByLocationId = input<Record<number, boolean>>({});

	readonly inclusionChange = output<IOrganicGrowthInclusionChange>();

	readonly currentLocations = computed(() => this.locations().filter(location => location.current));

	readonly impactedLocations = computed<IOrganicGrowthImpactedLocationRow[]>(() => {
		const inclusionMap = this.includedByLocationId();

		return this.locations()
			.filter(location => !location.current)
			.map(location => ({
				...location,
				included: inclusionMap[location.locationId] ?? true,
			}));
	});

	readonly allImpactedIncluded = computed(
		() =>
			this.impactedLocations().length > 0 &&
			this.impactedLocations().every(location => location.included),
	);

	readonly someImpactedIncluded = computed(() => {
		const impacted = this.impactedLocations();
		const includedCount = impacted.filter(location => location.included).length;
		return includedCount > 0 && includedCount < impacted.length;
	});

	onIncludeLocationChange(locationId: number, included: boolean): void {
		this.inclusionChange.emit({ locationId, included });
	}

	onIncludeAllImpactedChange(included: boolean): void {
		this.impactedLocations().forEach(location => {
			if (location.included !== included) {
				this.inclusionChange.emit({
					locationId: location.locationId,
					included,
				});
			}
		});
	}
}
