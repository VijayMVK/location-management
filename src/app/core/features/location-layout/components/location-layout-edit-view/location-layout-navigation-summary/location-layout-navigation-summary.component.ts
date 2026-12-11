import { Component, Input, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { MenuItem } from 'primeng/api';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { LOCATION_MANAGEMENT_ROLES, LOCATION_SIZE_ROLES } from 'app/shared/constants/user-types.constants';
import { MenuModule } from 'primeng/menu';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-location-layout-navigation-summary',
    templateUrl: './location-layout-navigation-summary.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MenuModule, MatIcon]
})
export class LocationLayoutNavigationSummaryComponent implements OnInit {
    private readonly router = inject(Router);
    private readonly stateStorageService = inject(StateStorageService);
    private readonly accountService = inject(AccountService);

    @Input() locationDetails: ILocationDetails;

    items: MenuItem[];

    ngOnInit() {
        this.instantiateMenuItems();
    }

    private instantiateMenuItems(): void {
        this.items = [
            {
                id: '1',
                label: 'View Location Details',
                visible: this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES),
                command: () => {
                    this.stateStorageService.storeLayoutState(this.router.url);
                    this.router.navigate([`locations/view/${this.locationDetails.id}`]);
                }
            },
            {
                id: '2',
                label: 'View Location Size Details',
                visible: this.accountService.hasAnyAuthority(LOCATION_SIZE_ROLES),
                command: () => {
                    this.router.navigate(['location-size/overview'], {
                        state: { location: this.locationDetails, period: new Date() }
                    });
                }
            }
        ];
    }
}
