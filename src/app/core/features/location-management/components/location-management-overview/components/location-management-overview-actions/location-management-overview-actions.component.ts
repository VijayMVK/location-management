import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { LocationManagementOverviewDataService } from '../../../../services/location-management-overview-data.service';
import { LocationManagementOverviewService } from '../../../../services/location-management-overview.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LOCATION_CAROUSEL_ITEMS } from 'app/shared/constants/location-carousel.constants';
import { NEW_LOCATION_NO_COMPANIES_TOOLTIP, NEW_LOCATION_TOOLTIP } from 'app/shared/constants/location-management-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectionService } from 'app/shared/services/selection.service';
import { AccountService } from 'app/core/services/account.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';

@Component({
    selector: 'jhi-location-management-overview-actions',
    templateUrl: './location-management-overview-actions.component.html',
    styleUrls: ['../../../../../../../location-management.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, RouterLink, FaIconComponent, MatMenuTrigger, MatMenu, MatMenuItem]
})
export class LocationManagementOverviewActionsComponent implements OnInit {
    private readonly locationManagementOverviewService = inject(LocationManagementOverviewService);
    private readonly locationManagementOverviewDataService = inject(LocationManagementOverviewDataService);
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly accountService = inject(AccountService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    @Input() unitOfMeasure: string;

    exportStandardView = 'exportStandardView';
    exportDetailedView = 'exportDetailedView';

    gridHasRows: boolean;
    exportParams: any;
    isGuest: boolean;
    hasCompanies = false;
    newLocationTooltip = '';

    ngOnInit() {
        this.checkIfGuest();
        void this.getAccount();
        this.listenToExportParamsChange();
    }

    async getAccount(): Promise<void> {
        const accountData = await this.accountService.identity();
        this.hasCompanies = !!accountData?.companies?.length;
        this.newLocationTooltip = this.hasCompanies ? NEW_LOCATION_TOOLTIP : NEW_LOCATION_NO_COMPANIES_TOOLTIP;
    }

    private checkIfGuest(): void {
        this.isGuest = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_GUEST;
    }

    listenToExportParamsChange() {
        this.locationManagementOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(exportMethod: string): void {
        const requestParams = this.exportParams;
        requestParams.uom = this.unitOfMeasure;
        if (this.selectionService?.selectedIds) {
            requestParams.ids = this.selectionService.selectedIds;
        }
        this.parsingInProgressService.openParsingInProgressDialog(LOCATION_CAROUSEL_ITEMS);

        this.locationManagementOverviewService[exportMethod](requestParams).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressService.closeParsingInProgressDialog();
        });
    }
}
