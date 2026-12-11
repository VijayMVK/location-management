import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationLayoutOverviewActionsComponent } from './location-layout-overview-actions/location-layout-overview-actions.component';
import { LocationLayoutOverviewTableComponent } from './location-layout-overview-table/location-layout-overview-table.component';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';

@Component({
    selector: 'jhi-location-layout-overview',
    templateUrl: './location-layout-overview.component.html',
    styleUrls: ['../../location-layout.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, LocationLayoutOverviewActionsComponent, LocationLayoutOverviewTableComponent]
})
export class LocationLayoutOverviewComponent implements OnInit {
    private readonly unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);

    isLocationLayoutMember: boolean;
    unitOfMeasure: string;
    LAYOUT_TABLE_PARAMS = LOCATION_SESSION_STORAGE.LOCATIONS_LAYOUT_TABLE_PARAMS;
    private readonly destroyRef = inject(DestroyRef);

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
        this.unitsOfMeasureService.getUnitOfMeasure()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }
}
