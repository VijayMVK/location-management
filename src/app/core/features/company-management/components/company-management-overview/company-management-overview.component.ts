import { Component } from '@angular/core';
import { CompanyManagementOverviewActionsComponent } from './company-management-overview-actions/company-management-overview-actions.component';
import { CompanyManagementOverviewInteractiveKpisComponent } from './company-management-overview-interactive-kpis/company-management-overview-interactive-kpis.component';
import { CompanyManagementOverviewTableComponent } from './company-management-overview-table/company-management-overview-table.component';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';

@Component({
    selector: 'jhi-company-management-overview',
    templateUrl: './company-management-overview.component.html',
    styleUrls: ['../../company-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, CompanyManagementOverviewActionsComponent, CompanyManagementOverviewInteractiveKpisComponent, CompanyManagementOverviewTableComponent]
})
export class CompanyManagementOverviewComponent {
    USER_ROLE_TYPES = USER_ROLE_TYPES;
    COMPANY_TABLE_PARAMS = LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS;
}
