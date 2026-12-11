import { Component } from '@angular/core';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { BranchActionsComponent } from './branch-actions/branch-actions.component';
import { BranchTableComponent } from './branch-table/branch-table.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';

@Component({
    selector: 'jhi-branch-configuration',
    templateUrl: './branch-configuration.component.html',
    styleUrls: ['../../configuration-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, BranchActionsComponent, BranchTableComponent]
})
export class BranchConfigurationComponent {
    LOCATION_SESSION_STORAGE = LOCATION_SESSION_STORAGE;
}















