import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ILocationKPI, LocationKPI } from 'app/shared/models/location-kpi.model';
import {
    DRAFT_REQUESTS_KPI,
    PENDING_APPROVAL_REQUESTS_KPI,
    SUBMITTED_REQUESTS_KPI,
    TOTAL_LOCATIONS_KPI,
    WARNINGS_KPI_FILTER
} from 'app/shared/constants/location-management-overview-kpis-constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationManagementOverviewService } from 'app/core/features/location-management/services/location-management-overview.service';
import { LocationManagementOverviewDataService } from 'app/core/features/location-management/services/location-management-overview-data.service';
import { NgClass } from '@angular/common';
import { KpiSelectedPipe } from 'app/shared/pipes/kpi-selected.pipe';

@Component({
    selector: 'jhi-location-management-overview-interactive-kpis',
    templateUrl: './location-management-overview-interactive-kpis.component.html',
    styleUrls: ['../../../../../../../location-management.scss'],
    standalone: true,
    imports: [NgClass, KpiSelectedPipe]
})
export class LocationManagementOverviewInteractiveKpisComponent implements OnInit {
    private readonly warningsKpiFilter = WARNINGS_KPI_FILTER;
    private readonly locationManagementOverviewService = inject(LocationManagementOverviewService);
    private readonly locationManagementOverviewDataService = inject(LocationManagementOverviewDataService);

    private readonly destroyRef = inject(DestroyRef);

    TOTAL_LOCATIONS_KPI = TOTAL_LOCATIONS_KPI;
    SUBMITTED_REQUESTS_KPI = SUBMITTED_REQUESTS_KPI;
    DRAFT_REQUESTS_KPI = DRAFT_REQUESTS_KPI;
    PENDING_APPROVAL_REQUESTS_KPI = PENDING_APPROVAL_REQUESTS_KPI;
    locationsWithWarningsKpi = 'locationsWithWarningsKpi';

    kpiInfo: ILocationKPI;
    selectedKPI: string | string[];

    constructor() {
        this.kpiInfo = new LocationKPI(0, 0, 0, 0, 0, 0);
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
    }

    private getKpiInfo(): void {
        this.locationManagementOverviewService.getKpiInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(res => {
            this.kpiInfo = res.body;
        });
    }

    listenToKPIChanges(): void {
        this.locationManagementOverviewDataService.getCurrentKpiStatusList().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (resp?.includes(this.warningsKpiFilter)) {
                this.selectedKPI = this.locationsWithWarningsKpi;
            } else {
                this.selectedKPI = resp;
            }
        });
    }

    getLocationsWithWarnings(): void {
        this.getKpiInfo();
        this.locationManagementOverviewDataService.setCurrentKpiStatusList([this.warningsKpiFilter]);
    }

    getLocationsByKpiStatus(statusList: string[]): void {
        this.getKpiInfo();
        this.locationManagementOverviewDataService.setCurrentKpiStatusList(statusList);
    }
}
