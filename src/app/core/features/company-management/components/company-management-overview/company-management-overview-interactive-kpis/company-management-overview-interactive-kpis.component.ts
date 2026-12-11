import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {CompanyKPI, ICompanyKPI} from 'app/core/features/company-management/models/company-kpi.model';
import {CompanyManagementOverviewDataService} from '../../../services/company-management-overview-data.service';
import {CompanyManagementOverviewService} from '../../../services/company-management-overview.service';
import {
  DRAFT_REQUESTS_KPI,
  APPROVED_REQUESTS_KPI,
  TOTAL_COMPANIES_KPI,
  PENDING_APPROVAL_KPI
} from 'app/core/features/company-management/costants/company-management-overview-kpis-constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';

@Component({
    selector: 'jhi-company-management-overview-interactive-kpis',
    templateUrl: './company-management-overview-interactive-kpis.component.html',
    styleUrls: ['../../../company-management.scss'],
    standalone: true,
    imports: [NgClass]
})
export class CompanyManagementOverviewInteractiveKpisComponent implements OnInit {
    private readonly companyManagementOverviewService = inject(CompanyManagementOverviewService);
    private readonly companyManagementOverviewDataService = inject(CompanyManagementOverviewDataService);

    private readonly destroyRef = inject(DestroyRef);

    TOTAL_COMPANIES_KPI = TOTAL_COMPANIES_KPI;
    APPROVED_REQUESTS_KPI = APPROVED_REQUESTS_KPI;
    DRAFT_REQUESTS_KPI = DRAFT_REQUESTS_KPI;
    PENDING_APPROVAL_KPI = PENDING_APPROVAL_KPI;

    kpiInfo: ICompanyKPI;
    selectedKPIList: string[];

    constructor() {
        this.kpiInfo = new CompanyKPI(0, 0, 0, 0);
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
    }

    private getKpiInfo(): void {
        this.companyManagementOverviewService.getKpiInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.kpiInfo = resp.body;
        });
    }

    listenToKPIChanges(): void {
        this.companyManagementOverviewDataService.getCurrentKpiStatusList().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: string[]) => {
            this.selectedKPIList = resp;
        });
    }

    getCompaniesByKpiStatus(statusList: string[]): void {
        this.getKpiInfo();
        this.companyManagementOverviewDataService.setCurrentKpiStatusList(statusList);
    }
}
