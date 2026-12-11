import { AfterViewChecked, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogClose, MatDialogActions } from '@angular/material/dialog';
import {Router} from '@angular/router';
import {ICompanyGeneralInfo} from 'app/core/features/company-management/models/company-general-info.model';
import {ILocationGeneralInfo} from 'app/shared/models/location-general-info.model';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { COMPANY_MANAGEMENT_OVERVIEW_LOCATIONS_DIALOG_COLUMNS } from 'app/core/features/company-management/costants/company-management-overview-locations-dialog.constants';
import { ICompanyManagementLocationsDialogData } from 'app/core/features/company-management/models/company-management-location-dialog-data.model';
import { BehaviorSubject } from 'rxjs';
import { TableModule } from 'primeng/table';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { StatusPipe } from '../../../../../../shared/pipes/status.pipe';
import { IsHyperLinkColumnPipe } from 'app/core/features/company-management/pipes/is-hyper-link-column.pipe';

@Component({
    selector: 'jhi-company-management-overview-locations-dialog',
    templateUrl: './company-management-overview-locations-dialog.component.html',
    styleUrls: ['../../../company-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, TableModule, PrimeTemplate, NgClass, MatTooltip, MatDialogActions, MatButton, FaIconComponent, AsyncPipe, StatusPipe, IsHyperLinkColumnPipe]
})
export class CompanyManagementOverviewLocationsDialogComponent implements OnInit, AfterViewChecked {
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly helperService = inject(HelperService);
    private readonly router = inject(Router);
    private readonly data = inject<ICompanyManagementLocationsDialogData>(MAT_DIALOG_DATA);
    private readonly dialogRef = inject<MatDialogRef<CompanyManagementOverviewLocationsDialogComponent>>(MatDialogRef);
    readonly locationManagementTrackByService = inject(LocationManagementTrackByService);

    tableColumns: IGridColumn[];
    company: ICompanyGeneralInfo;
    requestStatus: string;
    loading$ = new BehaviorSubject<boolean>(false);
    tableRows: ILocationGeneralInfo[];

    ngOnInit() {
        queueMicrotask(() => this.loading$.next(true));
        this.tableColumns = COMPANY_MANAGEMENT_OVERVIEW_LOCATIONS_DIALOG_COLUMNS;
        this.company = this.data.company;
        this.tableRows = this.mapResponseToTableRows(this.data.locations);
        queueMicrotask(() => this.loading$.next(false));
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    private mapResponseToTableRows(body: ILocationGeneralInfo[]): ILocationGeneralInfo[] {
        const clusterColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'cluster');
        const divisionColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'division');
        const countryColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'country');

        return body.map(row => {
            if(row?.cluster) {
                row.cluster.label = this.helperService.setLabelOnEntity(row.cluster, clusterColumn.labelComposition);
            }
            if (row?.division) {
                row.division.label = this.helperService.setLabelOnEntity(row.division, divisionColumn.labelComposition);
            }
            if (row?.country) {
                row.country.label = this.helperService.setLabelOnEntity(row.country, countryColumn.labelComposition);
            }
            return row;
        });
    }

    routeToViewPage(location: ILocationGeneralInfo): void {
        this.router.navigate([`locations/view/${location.id}`]);
        this.close();
    }

    close() {
        this.dialogRef.close();
    }
}
