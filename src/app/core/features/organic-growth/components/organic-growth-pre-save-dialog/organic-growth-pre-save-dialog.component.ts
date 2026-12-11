import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
    IOrganicGrowthImpactedLocation,
    IOrganicGrowthInclusionChange,
    OrganicGrowthPreSaveDialogData,
    OrganicGrowthPreSaveDialogResult
} from 'app/shared/models/organic-growth-general-info.model';
import { OrganicGrowthImpactedLocationsComponent } from '../organic-growth-impacted-locations/organic-growth-impacted-locations.component';
import { ORGANIC_GROWTH_DIALOG_ACTIONS } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';

@Component({
    selector: 'jhi-organic-growth-pre-save-dialog',
    templateUrl: './organic-growth-pre-save-dialog.component.html',
    styleUrls: ['./organic-growth-pre-save-dialog.component.scss'],
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, FontAwesomeModule, OrganicGrowthImpactedLocationsComponent]
})
export class OrganicGrowthPreSaveDialogComponent {
    private readonly dialogRef = inject(MatDialogRef<OrganicGrowthPreSaveDialogComponent>);

    readonly data = inject<OrganicGrowthPreSaveDialogData>(MAT_DIALOG_DATA);
    readonly dialogActions = ORGANIC_GROWTH_DIALOG_ACTIONS;

    includedByLocationId: Record<number, boolean> = this.buildInitialInclusionMap(this.data?.locations ?? []);

    onInclusionChange(event: IOrganicGrowthInclusionChange): void {
        this.includedByLocationId = {
            ...this.includedByLocationId,
            [event.locationId]: event.included
        };
    }

    confirm(): void {
        const result: OrganicGrowthPreSaveDialogResult = {
            action: this.dialogActions.CONFIRM,
            impactedLocationIds: this.getSelectedImpactedLocationIds()
        };

        this.dialogRef.close(result);
    }

    private getSelectedImpactedLocationIds(): number[] {
        return Object.entries(this.includedByLocationId)
            .filter(([, included]) => included)
            .map(([locationId]) => Number(locationId));
    }

    private buildInitialInclusionMap(locations: IOrganicGrowthImpactedLocation[]): Record<number, boolean> {
        return locations
            .filter(location => !location.current)
            .reduce<Record<number, boolean>>((inclusionMap, location) => {
                inclusionMap[location.locationId] = true;
                return inclusionMap;
            }, {});
    }
}
