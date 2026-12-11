import { AfterViewChecked, AfterViewInit, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { TreeNode, PrimeTemplate } from 'primeng/api';
import { LocationManagementAddEditService } from '../../services/location-management-add-edit.service';
import { IWorkingDay } from 'app/shared/models/working-days.model';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import {
    HISTORY_CATEGORIES_COLUMNS,
    HISTORY_DYNAMIC_FIELDS,
    HISTORY_EXPANDABLE_FIELDS,
    HISTORY_FB_MULTIBRAND_COLUMNS,
    HISTORY_LOCAL_SHOP_POS_ID_COLUMNS,
    HISTORY_MULTIBRAND_COLUMNS,
    HISTORY_REASON_COLUMNS,
    HISTORY_STANDARD_COLUMNS,
    HISTORY_WORKING_DAYS_COLUMNS,
    TOTAL_OPERATIONAL_SPACE_COLUMNS
} from 'app/shared/constants/location-management-history-table.constants';
import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { ILocationHistoryDialogData } from 'app/shared/models/location-management-history-dialog-data.model';
import { shopSizeHistoryFieldName } from 'app/shared/utils/shop-size-unit.utils';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass, NgStyle, UpperCasePipe, DecimalPipe, TitleCasePipe, DatePipe } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { UnitConversionPipe } from '../../../../../shared/pipes/unit-conversion.pipe';
import { HistoryFieldExpandablePipe } from 'app/shared/pipes/history-field-expandable.pipe';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';
import { IBrand } from 'app/shared/models/brand.model';

@Component({
    selector: 'jhi-location-management-history',
    templateUrl: './location-management-history-dialog.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TreeTableModule, NgClass, PrimeTemplate, NgStyle, MatTooltip, MatDialogActions, MatButton, FaIconComponent, UpperCasePipe, DecimalPipe, TitleCasePipe, DatePipe, YesNoPipe, UnitSymbolPipe, UnitConversionPipe, HistoryFieldExpandablePipe]
})

export class LocationManagementHistoryDialogComponent implements OnInit, AfterViewInit, AfterViewChecked {
    private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);
    helperService = inject(HelperService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    data = inject<ILocationHistoryDialogData>(MAT_DIALOG_DATA);

    @ViewChild('historyTreeTable', { static: true }) private readonly historyTreeTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);

    SQM_VALUE = SQM_VALUE;
    SQFT_VALUE = SQFT_VALUE;

    locationId: number;
    selectedField: LocationAddEditFormField;

    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    mappingMethod: string;
    treeTableVerticalScrollbarClass: string;
    unitOfMeasure: string;

    ngOnInit() {
        this.selectedField = this.data.selectedField;
        this.locationId = this.data.locationId;
        this.unitOfMeasure = this.data.unitOfMeasure;
        this.mapTableColumnsByField();
        this.getHistoryData();
    }

    ngAfterViewInit() {
        this.fixTableAlignment();
    }

    ngAfterViewChecked() {
        this.fixTableAlignment();
    }

    private fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
        });
    }

    mapTableColumnsByField(): void {
        this.tableColumns = structuredClone(HISTORY_STANDARD_COLUMNS);
        this.mappingMethod = 'mapDataToRegularField';

        if (!HISTORY_EXPANDABLE_FIELDS.includes(this.selectedField.field) && !this.fieldIsDynamic()) {
            return;
        }

        switch (this.selectedField.field) {
            case 'categories':
                this.tableColumns = this.tableColumns.concat(HISTORY_CATEGORIES_COLUMNS);
                this.mappingMethod = 'mapDataToCategories';
                return;
            case 'localShopPosIds':
                this.tableColumns = this.tableColumns.concat(HISTORY_LOCAL_SHOP_POS_ID_COLUMNS);
                this.mappingMethod = 'mapDataToLocalShopPosIds';
                return;
            case 'workingDays':
                this.tableColumns = this.tableColumns.concat(HISTORY_WORKING_DAYS_COLUMNS);
                this.mappingMethod = 'mapDataToWorkingDays';
                return;
            case 'multiBrand':
                this.tableColumns = this.tableColumns.concat(HISTORY_MULTIBRAND_COLUMNS);
                this.mappingMethod = 'mapDataToMultiBrand';
                return;
            case 'fbMultiBrand':
                this.tableColumns = this.tableColumns.concat(HISTORY_FB_MULTIBRAND_COLUMNS);
                this.mappingMethod = 'mapDataToFbMultiBrand';
                return;
            case 'locationStatus':
                this.tableColumns.splice(1, 0, HISTORY_REASON_COLUMNS);
                this.mappingMethod = 'mapDataToLocationStatus';
                return;
            case 'totalCommercialSpace':
            case 'totalCommercialSpaceSqf':
                this.tableColumns.splice(1, 0, TOTAL_OPERATIONAL_SPACE_COLUMNS);
                this.mappingMethod = 'mapDataTotoTalOperationalSpace';
                return;
        }
    }

    getHistoryData(): void {
        this.locationManagementAddEditService
            .getHistory({
                fieldName: shopSizeHistoryFieldName(this.selectedField.field, this.unitOfMeasure),
                locationId: this.locationId
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.rows = this[this.mappingMethod](resp);
            });
    }

    mapDataToCategories(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: { categories: this.helperService.addLabelAndSortByCode(row.historyField.history, ['code', 'description']) }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToLocalShopPosIds(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: { localShopPosIds: row.historyField.history }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToWorkingDays(history: any[]): TreeNode[] {
        const workingDaysMapper = WORKING_DAYS_DEFAULT_VALUES.map((day: IWorkingDay, index: number) => ({ day: day.workingDay, index }));

        for (const historyRow of history) {
            historyRow.historyField.history.sort((day1: IWorkingDay, day2: IWorkingDay) => {
                const day1Index = workingDaysMapper.find(workingDay => day1.workingDay === workingDay.day).index;
                const day2Index = workingDaysMapper.find(workingDay => day2.workingDay === workingDay.day).index;
                return day1Index > day2Index ? 1 : -1;
            });
        };

        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: row.historyField.history.map(workingDay => ({
                data: {
                    ...workingDay
                }
            }))
        }));
        return treeNodes;
    }

    mapDataToMultiBrand(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: {
                        multiBrand: row.historyField.history
                            ? this.labelConfiguredHistoryBrands(row.historyField.history, ['code', 'description'])
                            : []
                    }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToFbMultiBrand(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: row,
            children: [
                {
                    data: {
                        fbMultiBrand: row?.historyField?.history
                            ? this.labelConfiguredHistoryBrands(row.historyField.history, ['code'])
                            : []
                    }
                }
            ]
        }));
        return treeNodes;
    }

    private labelConfiguredHistoryBrands(brands: IBrand[], fallbackProperties: string[]): IBrand[] {
        return this.helperService
            .addLabelAndSortByCode(brands || [], fallbackProperties)
            .map((brand: IBrand) => {
                if (!brand?.brandRegion) {
                    return brand;
                }

                return {
                    ...brand,
                    label: formatConfiguredBrandDisplayLabel(brand, brand.label),
                };
            });
    }

    mapDataToRegularField(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: this.pickHistoryValue(row.historyField),
            },
        }));
        return treeNodes;
    }

    /** Prefer generic `history`, then unit-specific shop-size companions from BE. */
    private pickHistoryValue(historyField: Record<string, unknown> | null | undefined): unknown {
        if (!historyField) return undefined;
        if (historyField.history !== undefined && historyField.history !== null) {
            return historyField.history;
        }
        if (this.unitOfMeasure === SQFT_VALUE) {
            return (
                historyField.totalContractualSpaceSqf ??
                historyField.totalCommercialSpaceSqf ??
                historyField.totalOperationalSpaceSqf
            );
        }
        return (
            historyField.totalContractualSpace ??
            historyField.totalCommercialSpace ??
            historyField.totalOperationalSpace
        );
    }

    mapDataToLocationStatus(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: row.historyField.history.split('-')[0],
                reason: row.historyField.history.split('-')[1]
            }
        }));
        return treeNodes;
    }

    mapDataTotoTalOperationalSpace(history: any[]): TreeNode[] {
        // BE returns the companion matching the requested fieldName (SQM vs SQF).
        // Do not always read totalOperationalSpace — that leaves the History column empty in feet.
        const isSqf = this.unitOfMeasure === SQFT_VALUE;
        return history.map(row => ({
            data: {
                ...row,
                history: isSqf
                    ? row.historyField?.totalOperationalSpaceSqf
                    : row.historyField?.totalOperationalSpace,
                effectiveDate: row.historyField?.effectiveDate,
            },
        }));
    }

    /** Shop-size history is already in the active unit from the API — no FE conversion. */
    isUnitAwareHistoryField(): boolean {
        return (
            this.selectedField?.field === 'totalCommercialSpace' ||
            this.selectedField?.field === 'totalCommercialSpaceSqf' ||
            this.selectedField?.field === 'totalContractualSpace' ||
            this.selectedField?.field === 'totalContractualSpaceSqf'
        );
    }

    fieldIsDynamic(): boolean {
        return HISTORY_DYNAMIC_FIELDS.includes(this.selectedField.field);
    }

}
