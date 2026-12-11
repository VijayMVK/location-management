import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LocationManagementOverviewActionsComponent } from './components/location-management-overview-actions/location-management-overview-actions.component';
import { LocationManagementOverviewInteractiveKpisComponent } from './components/location-management-overview-interactive-kpis/location-management-overview-interactive-kpis.component';
import { LocationManagementOverviewTableComponent } from './components/location-management-overview-table/location-management-overview-table.component';
import { LocationHiddenForRolesDirective } from 'app/shared/directives/location-hidden-for-roles.directive';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';

@Component({
    selector: 'jhi-location-management-overview',
    templateUrl: './location-management-overview.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, LocationManagementOverviewActionsComponent, LocationManagementOverviewInteractiveKpisComponent, LocationManagementOverviewTableComponent, LocationHiddenForRolesDirective]
})
export class LocationManagementOverviewComponent implements OnInit {
    private readonly unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);
    private readonly stateStorageService = inject(StateStorageService);

    private readonly destroyRef = inject(DestroyRef);

    USER_ROLE_TYPES = USER_ROLE_TYPES;
    unitOfMeasure: string;
    LOCATIONS_TABLE_PARAMS = LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS;

    ngOnInit() {
        this.getUnitOfMeasure();
        this.listenToUnitOfMeasureChanges();
        this.stateStorageService.resetLayoutState();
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
        this.unitsOfMeasureService.getUnitOfMeasure().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }
}
