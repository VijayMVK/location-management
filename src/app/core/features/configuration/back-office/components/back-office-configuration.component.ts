import { Component } from '@angular/core';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { BackOfficeActionsComponent } from './back-office-actions/back-office-actions.component';
import { BackOfficeTableComponent } from './back-office-table/back-office-table.component';

@Component({
    selector: 'jhi-back-office-configuration',
    templateUrl: './back-office-configuration.component.html',
    styleUrls: ['../../configuration-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, BackOfficeActionsComponent, BackOfficeTableComponent]
})
export class BackOfficeConfigurationComponent {}















