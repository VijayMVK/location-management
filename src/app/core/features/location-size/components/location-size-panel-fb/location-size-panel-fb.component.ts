import { Component, Input, Output, EventEmitter, ViewChild, inject, ViewContainerRef, EnvironmentInjector } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { ILocationSqmInfo, ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { UNMAPPED_SPACE_FORMULA_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { MatDialog } from '@angular/material/dialog';
import { AddPropertiesDialogComponent } from '../location-size-overview-right-panel/add-properties-dialog/add-properties-dialog.component';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { isShopSizeDisabled } from 'app/shared/utils/shop-size-utils';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { LocationSizePropertiesEditModeComponent } from '../location-size-properties-edit-mode/location-size-properties-edit-mode.component';
import { LocationSizePropertiesViewModeComponent } from '../location-size-properties-view-mode/location-size-properties-view-mode.component';
import { MatTooltip } from '@angular/material/tooltip';
import { LocationSizeOverviewUnmappedSpaceEditComponent } from '../location-size-overview-unmapped-space-edit/location-size-overview-unmapped-space-edit.component';
import { LocationSizeOverviewUnmappedSpaceViewComponent } from '../location-size-overview-unmapped-space-view/location-size-overview-unmapped-space-view.component';
import { DecimalPipe } from '@angular/common';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { IsTradingOrNonTradingAreaPipe } from '../../../../../shared/pipes/is-trading-or-non-trading-area.pipe';

@Component({
    selector: 'jhi-location-size-panel-fb',
    templateUrl: './location-size-panel-fb.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [FormsModule, MatButton, MatIcon, LocationSizePropertiesEditModeComponent, LocationSizePropertiesViewModeComponent, MatTooltip, LocationSizeOverviewUnmappedSpaceEditComponent, LocationSizeOverviewUnmappedSpaceViewComponent, DecimalPipe, UnitSymbolPipe, IsTradingOrNonTradingAreaPipe]
})
export class LocationSizePanelFbComponent {
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly helperService = inject(HelperService);
    private readonly dialog = inject(MatDialog);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @Input() set openingMode(openingModeValue: string) {
        this.currentOpeningMode = openingModeValue;
    }
    @Input() set locationSqmData(newLocationSqmData: ILocationSqmInfo) {
        this.currentSqmData = newLocationSqmData;
        this.isShopSizeDisabled = isShopSizeDisabled(this.currentSqmData, this.locationManagementPermissionsService, this.helperService);
    }
    @Input() initialSqmData: ILocationSqmInfo;
    @Input() unitOfMeasure: string;
    @Input() previousPeriodLocationSqmData: ILocationSqmInfo;
    @Input() unmappedSpaceReasonsOptions: string[];

    @Output() getReasons = new EventEmitter<string>();
    @Output() valueChange = new EventEmitter<void>();
    @Output() fieldError = new EventEmitter<{
        field: ILocationSizeRightPanelField;
        error: string;
    }>();

    @ViewChild('fbPanelForm', { static: false }) fbPanelForm: NgForm;

    locationSizeUnmappedSpaceFields: ILocationSizeRightPanelField[];
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
    LOCATION_SIZE_PROPERTY_TYPES = LOCATION_SIZE_PROPERTY_TYPES;
    propertiesDialogWidth = '600px';
    currentOpeningMode: string;
    currentSqmData: ILocationSqmInfo;
    isShopSizeDisabled: boolean;

    get fohProperties(): ILocationSizeValue[] {
        return this.currentSqmData?.sizeValues?.filter(value =>
            value?.property?.propertyGroup?.code === LOCATION_SIZE_PROPERTY_TYPES.FOH &&
            !value?.property?.total
        ) || [];
    }

    get bohProperties(): ILocationSizeValue[] {
        return this.currentSqmData?.sizeValues?.filter(value =>
            value?.property?.propertyGroup?.code === LOCATION_SIZE_PROPERTY_TYPES.BOH &&
            !value?.property?.total
        ) || [];
    }

    constructor() {
        this.locationSizeUnmappedSpaceFields = UNMAPPED_SPACE_FIELDS;
    }

    getUnmappedSpaceReasons(event: string): void {
        this.getReasons.emit(event);
    }

    updateValue(): void {
        this.valueChange.emit();
    }

    handleFieldError(event: { field: ILocationSizeRightPanelField; error: string }): void {
        this.fieldError.emit(event);
    }

    openAddPropertiesDialog(propertyType: string): void {
        const properties = propertyType === LOCATION_SIZE_PROPERTY_TYPES.FOH ? this.fohProperties : this.bohProperties;
        blurActiveElement();
        this.dialog.open(AddPropertiesDialogComponent, {
            data: {
                businessType: this.currentSqmData.location?.businessType,
                propertyType,
                unitOfMeasure: this.unitOfMeasure,
                initialData: properties
            },
            panelClass: 'properties-panel',
            width: this.propertiesDialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        }).afterClosed().subscribe(resp => {
            if (resp?.length) {
                this.currentSqmData.sizeValues = this.insertOrUpdateSizeValues(propertyType, this.currentSqmData.sizeValues, resp);
                this.valueChange.emit();
            }
        });
    }

    insertOrUpdateSizeValues(propertyType: string, target: ILocationSizeValue[], source: ILocationSizeValue[]): ILocationSizeValue[] {
        target = target.filter(p => source.map(s => s?.property?.id).includes(p?.property?.id) || p.property?.type !== propertyType || p.property.total);
        const map = new Map(target.map(item => [item?.property?.id, item]));
        for (const item of source) {
            const existingItem = map.get(item?.property?.id);
            if (existingItem) {
                map.set(item?.property?.id, {
                    ...existingItem,
                    propertyValue: item.propertyValue,
                    displayedValue: item.displayedValue || item.propertyValue
                });
            } else {
                map.set(item?.property?.id, item);
            }
        }
        return Array.from(map.values());
    }
}