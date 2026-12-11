import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILocationSizeGeneralInfo } from 'app/shared/models/location-size-general-info.model';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { LockService } from 'app/shared/services/lock.service';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LocationSizeOverviewActionsComponent } from './location-size-overview-actions/location-size-overview-actions.component';
import { LocationSizeOverviewInteractiveKpisComponent } from './location-size-overview-interactive-kpis/location-size-overview-interactive-kpis.component';
import { LocationSizeOverviewTableComponent } from './location-size-overview-table/location-size-overview-table.component';
import { LocationSizeOverviewRightPanelComponent } from './location-size-overview-right-panel/location-size-overview-right-panel.component';

@Component({
    selector: 'jhi-location-size-overview',
    templateUrl: './location-size-overview.component.html',
    styleUrls: ['./../location-size.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, LocationSizeOverviewActionsComponent, LocationSizeOverviewInteractiveKpisComponent, NgClass, LocationSizeOverviewTableComponent, LocationSizeOverviewRightPanelComponent]
})
export class LocationSizeOverviewComponent implements OnInit, OnDestroy {
    private readonly unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);
    private readonly lockService = inject(LockService);
    private readonly lockUtilsService = inject(LockUtilsService);
    dialog = inject(MatDialog);
    datepipe = inject(DatePipe);

    private readonly destroyRef = inject(DestroyRef);

    location: ILocationSizeGeneralInfo;
    openingMode: string;
    period: Date;
    dialogWidth = '500px';
    unitOfMeasure: string;

    ngOnInit() {
        this.getUnitOfMeasure();
        this.listenToUnitOfMeasureChanges();
    }

    listenToUnitOfMeasureChanges(): void {
        this.unitsOfMeasureBroadcastService
            .onUnitOfMeasureChanged()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getUnitOfMeasure();
            });
    }

    getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }

    setRightPanelParams(event: any): void {
        this.period = event ? event.period : null;
        this.openingMode = event ? event.openingMode : null;
        this.location = event ? event.location : null;
        if (this.openingMode === RIGHT_PANEL_OPENING_MODS.EDIT) {
            this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(true);
        } else {
            this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(false);
        }
    }

    activateLock(location: ILocationSizeGeneralInfo): void {
        const params: IActivateLockParams = {
            resourceId: location.sizeId,
            resourceType: RESOURCE_TYPE.LOCATION_SIZE
        };
        this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
            {
                next: () => {
                    this.setRightPanelParams({
                        period: this.period,
                        openingMode: RIGHT_PANEL_OPENING_MODS.EDIT,
                        location: location
                });
                },
                error: (err) => {
                    if (err?.status === 400) {
                        const errorMessage = err?.error?.message;
                        this.lockUtilsService.displayLockMessage(errorMessage);
                    }
                }
            });
    };


    deactivateLock(): void {
        const params: IDeactivateLockParams = {
            resourceType: RESOURCE_TYPE.LOCATION_SIZE
        };
        this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }

    onEditRequested(location: ILocationSizeGeneralInfo): void {
        if (!location.sizeId) {
            this.setRightPanelParams({
                period: this.period,
                openingMode: RIGHT_PANEL_OPENING_MODS.EDIT,
                location: location
            });
            return;
        }
        this.activateLock(location);
        this.lockUtilsService.listenToLockExtension(location.sizeId, RESOURCE_TYPE.LOCATION_SIZE);
    }

    ngOnDestroy(): void {
        this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(false);
    }
}
