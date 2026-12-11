import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { TOTAL_OPERATIONAL_SIZE_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { IOtherFohSqm } from 'app/shared/models/other-foh-sqm.model';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { IBohSqm } from 'app/shared/models/boh-sqm.model';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { HelperService } from 'app/core/services/helper.service';
import { Observable } from 'rxjs';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton, MatButton } from '@angular/material/button';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { LocationSizePanelFbComponent } from '../../../../location-size/components/location-size-panel-fb/location-size-panel-fb.component';
import { LocationSizeRightPanelDataContentComponent } from '../../../../location-size/components/location-size-overview-right-panel/location-size-right-panel-data-content/location-size-right-panel-data-content.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { UnitSymbolPipe } from '../../../../../../shared/pipes/unit-symbol.pipe';

@Component({
    selector: 'jhi-location-management-view-size-details-dialog',
    templateUrl: './location-management-view-size-details-dialog.component.html',
    styleUrls: ['../../../location-management.scss'],
    standalone: true,
    imports: [OverlayPanelModule, MatDialogTitle, MatIcon, NgClass, MatIconButton, MatDialogClose, CdkScrollable, MatDialogContent, LocationSizePanelFbComponent, LocationSizeRightPanelDataContentComponent, MatDialogActions, MatButton, FaIconComponent, DecimalPipe, UnitSymbolPipe]
})
export class LocationManagementViewSizeDetailsDialogComponent implements OnInit {
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    data = inject(MAT_DIALOG_DATA);
    unitsOfMeasureService = inject(UnitsOfMeasureService);
    locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    unitConversionPipe = inject(UnitConversionPipe);
    helperService = inject(HelperService);
    datePipe = inject(DatePipe);
    private readonly locationSizePanelService = inject(LocationSizePanelService);

    locationId: number;
    locationSqmData: ILocationSqmInfo;
    TOTAL_OPERATIONAL_SIZE_TOOLTIP = TOTAL_OPERATIONAL_SIZE_TOOLTIP.split('  ');
    displayedDifference: string;
    displayedDifferenceClass: string;
    unitOfMeasure: string;
    isBusinessTypeFB: boolean;
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;

    constructor() {
        const data = this.data;

        this.locationId = data.locationId;
        this.unitOfMeasure = data.unitOfMeasure;
        this.isBusinessTypeFB = data.isBusinessTypeFB;
    }

    ngOnInit() {
        this.getUnitOfMeasure();
    }

    private getLocationSizeData() {
        this.getCurrentPeriodLocationSizeData().subscribe(resp => {
            this.locationSqmData = this.locationSizeDataMappingService.mapLocationSqmDataOnReceive(resp.body, this.isBusinessTypeFB, this.unitOfMeasure);

            this.updateTotals();
        });
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(unitOfMeasureResponse => {
            this.unitOfMeasure = unitOfMeasureResponse.body;
            this.getLocationSizeData();
        });
    }

    updateTotals(): void {
        if (this.isBusinessTypeFB) {
            queueMicrotask(() => {
                this.locationSizeDataMappingService.updateFbTotals(this.locationSqmData);
                this.updateDifference();
            });
        } else {
            this.locationSizeDataMappingService.updateRetailTotals(this.locationSqmData);
            this.updateDifference();
        }
    }

    get totalOperationalDisplay(): number {
        return (
            this.locationSizeDataMappingService.getOperationalDisplayValue(
                this.locationSqmData?.location,
                this.unitOfMeasure,
            ) ?? 0
        );
    }

    private updateDifference(): void {
        const operationalDisplay = this.totalOperationalDisplay;
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            operationalDisplay,
            this.locationSqmData.totalSqm,
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            operationalDisplay,
            this.locationSqmData.totalSqm,
        );
    }

    getCurrentPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.locationId;
        const params = {
            effectiveDate: this.datePipe.transform(new Date(), 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    private convertNewResponseToLegacyStructure(resp: ILocationSqmInfo): ILocationSqmInfo {
        if (resp?.locationSqmCategories?.length) {
            const hasData = resp.locationSqmCategories.some(cat => cat?.area > 0);
            if (hasData) {
                return this.applyCommonMapping(resp);
            }
        }
        const locationSqmCategories: ILocationSqmCategory[] = [];
        const otherFohSqm: IOtherFohSqm = {};
        const bohSqm: IBohSqm = {};
        for (const sizeValue of resp.sizeValues) {
            const property = sizeValue?.property;
            if (!property) return;
            if (property.type === LOCATION_SIZE_PROPERTY_TYPES.CATEGORY) {
                locationSqmCategories.push({
                    id: sizeValue?.id,
                    category: {
                        ...property,
                        id: property.connectionFk,
                        code: property.connectionFk?.toString(),
                        description: property.name
                    },
                    area: sizeValue?.propertyValue || 0,
                    displayedArea: sizeValue?.propertyValue || 0
                });
            } else if (property.type === LOCATION_SIZE_PROPERTY_TYPES.OTHER) {
                this.mapProperty(otherFohSqm, property.name, OTHER_FOH_FIELDS, sizeValue?.propertyValue);
            } else if (property.type === LOCATION_SIZE_PROPERTY_TYPES.BOH) {
                this.mapProperty(bohSqm, property.name, BOH_FIELDS, sizeValue?.propertyValue);
            }
        }
        const convertedResp = {
            ...resp,
            locationSqmCategories,
            otherFohSqm,
            bohSqm
        };
        return this.applyCommonMapping(convertedResp);
    }

    private applyCommonMapping(resp: ILocationSqmInfo): ILocationSqmInfo {
        return {
            ...resp,
            locationSqmCategories: this.locationSizeDataMappingService.mapLocationCategoriesOnReceive(
                resp.locationSqmCategories,
                this.unitOfMeasure
            ),
            otherFohSqm: this.locationSizeDataMappingService.mapOtherFohSqmOnReceive(
                resp.otherFohSqm || {},
                this.unitOfMeasure
            ),
            bohSqm: this.locationSizeDataMappingService.mapBohSqmOnReceive(resp.bohSqm || {}, this.unitOfMeasure),
            unmappedSpace: this.locationSizeDataMappingService.mapValueOnReceive(resp.unmappedSpace, this.unitOfMeasure),
            unmappedSpaceDisplayed: this.locationSizeDataMappingService.mapValueOnReceive(
                resp.unmappedSpace,
                this.unitOfMeasure
            ),
            location: this.locationSizeDataMappingService.mapLocationDetailsOnReceive(resp.location, this.unitOfMeasure)
        };
    }

    private normalize(str?: string): string {
        return str ? [...str].filter(c => /[a-zA-Z]/.test(c))?.join('')?.toLowerCase() : '';
    }

    private mapProperty(sqm: IOtherFohSqm | IBohSqm, propertyName: string, fields: ILocationSizeRightPanelField[], propertyValue: number = 0): void {
        const value = propertyValue;
        const matchingField = fields.find(field =>
            this.normalize(field?.fieldLabel)?.includes(this.normalize(propertyName))
        );
        if (matchingField) {
            sqm[matchingField.field] = value;
            sqm[matchingField.displayedField] = value;
        }
    }
}
