import { Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { IBrand } from 'app/shared/models/brand.model';
import { Table, TableModule } from 'primeng/table';
import { HelperService } from 'app/core/services/helper.service';
import { IViewBrandsDialogData, viewBrandsField } from 'app/shared/models/view-brands-dialog-data.model';
import { LocationManagementFieldsOptionsService } from '../../../services/location-management-fields-options.service';
import { BehaviorSubject } from 'rxjs';
import { FB_MULTI_BRAND_TABLE_COLUMNS, MULTI_BRAND_TABLE_COLUMNS } from 'app/shared/constants/location-management-view-brands-table-columns.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { resolveConfiguredBrandName } from 'app/shared/utils/brand-region-display.util';

@Component({
    selector: 'jhi-location-management-view-brands-dialog',
    templateUrl: './location-management-view-brands-dialog.component.html',
    styleUrls: ['../../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TableModule, PrimeTemplate, NgClass, MatTooltip, MatDialogActions, MatButton, FaIconComponent, AsyncPipe]
})
export class LocationManagementViewBrandsDialogComponent implements OnInit {
    locationManagementAddEditService = inject(LocationManagementAddEditService);
    LocationManagementFieldsOptionsService = inject(LocationManagementFieldsOptionsService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    data = inject<IViewBrandsDialogData>(MAT_DIALOG_DATA);
    helperService = inject(HelperService);

    @ViewChild('brandsTable', { static: true }) brandsTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    brandsTableColumns: IGridColumn[];
    tableRows: IBrand[];
    brandIds: number[];
    rowsPerPage: number = ITEMS_PER_PAGE;
    totalRecords: number;
    field: LocationAddEditFormField;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor() {
        this.brandIds = this.data.brandIds;
        this.field = this.data.field;
    }

    ngOnInit() {
        this.setColumnsByField();
        this.getDataByFieldName();
    }

    private setColumnsByField(): void {
        switch(this.field.field) {
            case viewBrandsField.multiBrand:
                this.brandsTableColumns = MULTI_BRAND_TABLE_COLUMNS;
                break;
            case viewBrandsField.fbMultiBrand:
                this.brandsTableColumns = FB_MULTI_BRAND_TABLE_COLUMNS;
                break;
            default:
                this.brandsTableColumns = [];
                break;
        }
    }

    private getDataByFieldName(): void {
        switch(this.field.field) {
            case viewBrandsField.multiBrand:
                this.getBrandsByIds();
                break;
            case viewBrandsField.fbMultiBrand:
                this.getFbMultiBrandsByIds();
                break;
        }
    }

    private getFbMultiBrandsByIds(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.LocationManagementFieldsOptionsService.getFbBrandsByIds(this.brandIds)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(
            {
                next: resp => {
                    this.tableRows = this.labelConfiguredBrands(resp.body.externalFbMultiBrands);
                    this.loading$.next(false);
                    this.totalRecords = this.tableRows?.length;
                },
                error: () => {this.loading$.next(false);}
        });
    }

    private getBrandsByIds(): void {
        this.locationManagementAddEditService.getBrandsByIds(this.brandIds)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.tableRows = this.labelConfiguredBrands(resp.body.brands);
            this.totalRecords = this.tableRows?.length;
        });
    }

    private labelConfiguredBrands(brands: IBrand[] = []): IBrand[] {
        return this.helperService
            .addLabelAndSortByCode(brands || [], ['code', 'description'])
            .map((brand: IBrand) => {
                const brandName = resolveConfiguredBrandName(brand);

                return {
                    ...brand,
                    // Keep name/description plain; Brand Region is its own column for both retail and F&B.
                    label: brandName || brand.label,
                    description: brandName || brand.description,
                    brandRegion: brand.brandRegion || '',
                };
            });
    }

    rowTrackById = (index: number, item: any) => item.id;
}
