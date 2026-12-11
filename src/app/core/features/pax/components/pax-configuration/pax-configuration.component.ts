import { Component, DestroyRef, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AlertService } from 'app/core/services/alert.service';
import { IOperation } from 'app/shared/models/operation.model';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IVersion } from 'app/shared/models/version.model';
import { catchError, map } from 'rxjs';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { PaxConfigurationService } from '../../services/pax-configuration.service';
import { PaxBreakoutFlagsComponent } from './pax-breakout-flags/pax-breakout-flags.component';
import { DEFAULT_PAX_BREAKOUT_FLAGS, PaxBreakoutFlags, PaxConfigurationFlagsDTO } from './pax-breakout-flags/pax-breakout-flags.constants';
import { PaxConfigurationAggregationRuleEditorComponent } from './pax-configuration-aggregation-rule-editor/pax-configuration-aggregation-rule-editor.component';
import { PaxConfigurationSelectionComponent } from './pax-configuration-selection/pax-configuration-selection.component';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview/pax-configuration-versions-overview.component';

@Component({
    selector: 'jhi-pax-configuration',
    templateUrl: './pax-configuration.component.html',
    styleUrls: ['../../pax-management.scss'],
    standalone: true,
    imports: [PaxConfigurationSelectionComponent, PaxConfigurationVersionsOverviewComponent, JhiAlertComponent, PaxConfigurationAggregationRuleEditorComponent, PaxBreakoutFlagsComponent]
})
export class PaxConfigurationComponent {
    private readonly alertService = inject(AlertService);

    @ViewChild('versionsOverview') versionsOverview: PaxConfigurationVersionsOverviewComponent;
    canViewPaxBreakoutFlags = signal<boolean>(false);
    successMessage = 'Configuration version has been successfully saved!';
    paxConfiguration: IPaxConfigurationSelection;
    version: IVersion;
    previousVersion: IVersion;
    paxBreakoutFlags = signal<PaxBreakoutFlags | undefined>(undefined);

    private readonly paxConfigService = inject(PaxConfigurationService);
    private readonly destroyRef = inject(DestroyRef);

    updateConfiguration($event: IPaxConfigurationSelection): void {
        this.paxConfiguration = $event;
        this.handlePaxBreakoutFlags($event?.operation);

        if (!$event) {
            this.closeEditor();
        }
    }

    updateVersion($event: IVersion): void {
        this.version = $event;
    }

    updatePreviousVersion($event: IVersion): void {
        this.previousVersion = $event;
    }

    closeEditor(shouldRefreshVersions?: boolean): void {
        this.updateVersion(null);
        delete this.versionsOverview.selectedVersion;
        this.versionsOverview.isEditorOpen = false;

        if (shouldRefreshVersions) {
            this.refreshVersions();
            this.onSuccess();
        }
    }

    refreshVersions(): void {
        if (this.versionsOverview.hasVersions) {
            this.versionsOverview.versionsTable.reset();
        } else {
            this.versionsOverview.hasVersions = true;
        }
    }

    onSuccess(): void {
        this.alertService.success(this.successMessage, null, null);
    }

    savePaxBreakoutFlags(paxBreakoutFlags: PaxBreakoutFlags) {
        this.paxConfigService.saveBreakoutFlags(paxBreakoutFlags, this.paxConfiguration.operation.id!)
            .pipe(
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe({
                next: () => {
                    this.alertService.success('Pax breakout flags have been successfully saved!');
                },
                error: () => {
                    this.alertService.error('An error occurred while saving the pax breakout flags.');
                }
        });
    }

    private handlePaxBreakoutFlags(operation?: IOperation): void {
        const operationId = operation?.id;
         this.canViewPaxBreakoutFlags.set(!!operationId);
         this.paxBreakoutFlags.set(undefined);
         if (!operationId) {
             return;
         }
         this.paxConfigService.getBreakoutFlags(operationId)
             .pipe(
                 catchError(() => [DEFAULT_PAX_BREAKOUT_FLAGS]),
                 map((flags: PaxConfigurationFlagsDTO) => PaxConfigurationFlagsDTO.toPaxBreakoutFlags(flags) ?? DEFAULT_PAX_BREAKOUT_FLAGS),
                 takeUntilDestroyed(this.destroyRef)
             )
             .subscribe(flags => this.paxBreakoutFlags.set(flags));
    }
}
