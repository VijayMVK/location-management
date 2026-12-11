import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { DownloadableReportsComponent } from 'app/core/features/self-service-reporting/components/downloadable-reports/downloadable-reports.component';
import { ReportingTableComponent } from 'app/core/features/self-service-reporting/components/reporting/reporting-table/reporting-table.component';

@Injectable({
    providedIn: 'root'
})
export class EmptySelfServicePageGuard  {
    canDeactivate(
        component: ReportingTableComponent | DownloadableReportsComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): boolean {
        return (nextState?.url !== '/self-service');
    }
}
