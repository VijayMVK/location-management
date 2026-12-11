import { Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { Table, TableModule } from 'primeng/table';
import { HelperService } from 'app/core/services/helper.service';
import { BehaviorSubject } from 'rxjs';
import { ILoyaltyTableRow } from 'app/core/features/location-loyalty/models/loyalty-overview-grid-row.model';
import { LoyaltyOverviewService } from '../../../../services/loyalty-overview.service';
import { IBrands } from 'app/core/features/location-loyalty/models/loyalty-grid-response.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BRANDS_TABLE_COLUMNS } from 'app/core/features/location-loyalty/constants/loyalty-brands-table-columns.constants';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-loyalty-brands-dialog',
    templateUrl: './loyalty-brands-dialog.component.html',
    styleUrls: ['../../../../location-loyalty.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, TableModule, PrimeTemplate, NgClass, MatTooltip, MatDialogActions, MatButton, FaIconComponent, AsyncPipe]
})
export class LoyaltyBrandsDialogComponent implements OnInit {
    helperService = inject(HelperService);
    loyaltyOverviewService = inject(LoyaltyOverviewService);
    readonly dialogRef = inject<MatDialogRef<LoyaltyBrandsDialogComponent>>(MatDialogRef);
    private readonly data = inject<ILoyaltyTableRow>(MAT_DIALOG_DATA);
    locationManagementTrackByService = inject(LocationManagementTrackByService);

    @ViewChild('brandsTable', { static: true }) brandsTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    brandsTableColumns: IGridColumn[] = BRANDS_TABLE_COLUMNS;
    tableRows: IBrands[];
    loyaltyData: ILoyaltyTableRow;
    rowsPerPage: number = ITEMS_PER_PAGE;
    totalRecords: number;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor() {
        this.loyaltyData = this.data;
    }

    ngOnInit() {
        this.getBrands();
    }

    getBrands(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.loyaltyOverviewService.getBrands(this.loyaltyData.locationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.tableRows = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']).map((brand: IBrands) => ({
                        ...brand,
                        name: formatConfiguredBrandDisplayLabel(brand, brand.name),
                    }));
                    this.loading$.next(false);
                    this.totalRecords = this.tableRows?.length;
                },
                error: () => {this.loading$.next(false);}
            });
    }

    rowTrackById = (index: number, item: any) => item.id;

    close(): void {
        this.dialogRef.close();
    }
}
