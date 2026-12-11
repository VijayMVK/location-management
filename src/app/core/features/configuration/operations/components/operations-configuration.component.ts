import { Component } from '@angular/core';
import { OperationsActionsComponent } from './operations-actions/operations-actions.component';
import { OperationsTableComponent } from './operations-table/operations-table.component';
import { GeneralSearchComponent } from '../../../../../shared/components/general-search/general-search.component';

@Component({
    selector: 'jhi-operations-configuration',
    templateUrl: './operations-configuration.component.html',
    styleUrls: ['../../configuration-management.scss'],
    standalone: true,
    imports: [GeneralSearchComponent, OperationsActionsComponent, OperationsTableComponent]
})
export class OperationsConfigurationComponent {
}