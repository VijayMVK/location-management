import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { ILocationSizeKPI, LocationSizeKPI } from 'app/shared/models/location-size-kpi.model';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { Router } from '@angular/router';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { LOCATION_SIZE_NO_SQM_KPI_FILTER, LOCATION_SIZE_WARNINGS_KPI_FILTER } from 'app/shared/constants/location-size-overview-kpis.constants';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { _isEmpty } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { UnitConversionPipe } from '../../../../../shared/pipes/unit-conversion.pipe';

@Component({
    selector: 'jhi-location-size-overview-interactive-kpis',
    templateUrl: './location-size-overview-interactive-kpis.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [NgClass, DecimalPipe, UnitSymbolPipe, UnitConversionPipe]
})
export class LocationSizeOverviewInteractiveKpisComponent implements OnInit {
    private readonly locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    locationSizeOverviewDataService = inject(LocationSizeOverviewDataService);
    datePipe = inject(DatePipe);
    router = inject(Router);

    @Input() unitOfMeasure: string;

    private readonly destroyRef = inject(DestroyRef);

    SQM_VALUE = SQM_VALUE;
    kpiInfo: ILocationSizeKPI;
    selectedKPI: string;
    noSqmKpi = 'noSqmKpi';
    allActiveLocationsKpi = 'allActiveLocationsKpi';
    locationsWithWarningsKpi = 'locationsWithWarningsKpi';
    selectedPeriod: Date;

    constructor() {
        this.kpiInfo = new LocationSizeKPI(0, 0, 0, 0, 0);
        this.extractCurrentNavigation();
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.selectedPeriod = state.period;
        }
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
        this.listenToPeriodChanges();
        this.listenToKpisRefresh();
    }

    getKpiInfo(): void {
        const params = {
            effectiveDate: this.datePipe.transform(this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()), 'dd/MM/yyyy')
        };
        this.locationSizeOverviewService.getKpiInfo(params).subscribe(res => {
            this.kpiInfo = res.body;
        });
    }

    isKPISelected(kpi: string): boolean {
        return this.selectedKPI === kpi;
    }

    listenToPeriodChanges(): void {
        this.locationSizeOverviewDataService
            .getSelectedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: Date) => {
                this.selectedPeriod = resp;
                this.getKpiInfo();
            });
    }

    listenToKPIChanges(): void {
        this.locationSizeOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: string[]) => {
                if (!resp?.length || _isEmpty(resp)) {
                    this.selectedKPI = this.allActiveLocationsKpi;
                } else if (resp.includes(LOCATION_SIZE_NO_SQM_KPI_FILTER)) {
                    this.selectedKPI = this.noSqmKpi;
                } else if (resp.includes(LOCATION_SIZE_WARNINGS_KPI_FILTER)) {
                    this.selectedKPI = this.locationsWithWarningsKpi;
                } else {
                    this.selectedKPI = null;
                }
            });
    }

    listenToKpisRefresh(): void {
        this.locationSizeOverviewDataService
            .getKpisRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getKpiInfo();
            });
    }

    getLocationsWithWarnings(): void {
        this.getKpiInfo();
        this.locationSizeOverviewDataService.setCurrentKpiStatusList([LOCATION_SIZE_WARNINGS_KPI_FILTER]);
    }

    getLocationsWithNoSqm(): void {
        this.getKpiInfo();
        this.locationSizeOverviewDataService.setCurrentKpiStatusList([LOCATION_SIZE_NO_SQM_KPI_FILTER]);
    }
}
