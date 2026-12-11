import { Component, EnvironmentInjector, Input, OnInit, ViewContainerRef, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { DISABLED_DUE_TO_MULTIPLE_COUNTRIES, DISABLED_DUE_TO_MULTIPLE_SUBREGIONS, DISABLED_IN_DESTINATION_MODE_TOOLTIP } from 'app/shared/constants/pax-configuration-general.constants';
import { PAX_BY_DESTINATION } from 'app/shared/constants/pax-data-type-options.constants';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxRuleVisualizationDialogComponent } from './pax-rule-visualization-dialog/pax-rule-visualization-dialog.component';

@Component({
    selector: 'jhi-rule-visualization',
    templateUrl: './pax-rule-visualization.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, FaIconComponent]
})
export class PaxRuleVisualizationComponent implements OnInit {
    dialog = inject(MatDialog);
    router = inject(Router);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @Input() configuration: IPaxOverviewSelection;
    @Input() period: IPaxPeriod;
    @Input() paxDataType: any;
    @Input() granularity;

    disabledInDestinationModeTooltip = DISABLED_IN_DESTINATION_MODE_TOOLTIP;
    disabledDueToMultipleSubregions = DISABLED_DUE_TO_MULTIPLE_SUBREGIONS;
    disabledDueToMultipleCountries = DISABLED_DUE_TO_MULTIPLE_COUNTRIES;
    isActionDisabled: boolean;
    tooltip: string;

    dialogWidth = '500px';

    ngOnInit() {
        this.getViewConfigurationTooltip();
        this.isActionDisabled = this.isPaxByDestination() || this.hasMultipleSubregions() || this.hasMultipleCountries();
    }

    openRuleVisualizationDialogComponent(): void {
        this.dialog.open(PaxRuleVisualizationDialogComponent, {
            data: {
                configuration: this.configuration,
                period: this.period,
                granularity: this.granularity
            },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        });
    }

    viewConfiguration(): void {
        this.writeConfigurationToSessionStorage();
        this.navigateToConfiguration();
    }

    private writeConfigurationToSessionStorage(): void {
        sessionStorage.setItem('configuration', JSON.stringify(this.configuration));
    }

    private navigateToConfiguration(): void {
        this.router.navigate(['pax', 'configuration'], {
            state: { configuration: this.mapToConfigurationSelection() }
        });
    }

    getViewConfigurationTooltip(): void {
        if (this.isPaxByDestination()) {
            this.tooltip = this.disabledInDestinationModeTooltip;
        } else if (this.hasMultipleSubregions()) {
            this.tooltip = this.disabledDueToMultipleSubregions;
        } else if (this.hasMultipleCountries()) {
            this.tooltip = this.disabledDueToMultipleCountries;
        }
    }

    hasMultipleSubregions(): boolean {
        return this.configuration?.subregions && this.configuration.subregions.length > 1;
    }

    hasMultipleCountries(): boolean {
        return this.configuration?.countries && this.configuration.countries.length > 1;
    }

    isPaxByDestination(): boolean {
        return this.paxDataType?.value === PAX_BY_DESTINATION.value;
    }

    mapToConfigurationSelection(): IPaxConfigurationSelection {
        const configurationSelection: IPaxConfigurationSelection = {
            subregion: this.configuration.subregions[0],
            country: this.configuration.countries[0],
            ...this.configuration
        };
        return configurationSelection;
    }
}
