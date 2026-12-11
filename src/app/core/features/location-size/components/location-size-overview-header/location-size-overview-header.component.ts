import { Component, Input } from '@angular/core';
import { ILocationSizeGeneralInfo } from 'app/shared/models/location-size-general-info.model';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { TOTAL_OPERATIONAL_SIZE_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { LocationSizeStatusIndicatorComponent } from '../location-size-overview-right-panel/location-size-status-indicator/location-size-status-indicator.component';
import { MatIcon } from '@angular/material/icon';
import { NgClass, DecimalPipe } from '@angular/common';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { pickShopSizeDisplayValue } from 'app/shared/utils/shop-size-unit.utils';

@Component({
    selector: 'jhi-location-size-overview-header',
    templateUrl: './location-size-overview-header.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [OverlayPanelModule, LocationSizeStatusIndicatorComponent, MatIcon, NgClass, DecimalPipe, UnitSymbolPipe]
})
export class LocationSizeHeaderOverviewComponent {
    @Input() locationSqmData: ILocationSqmInfo;
    @Input() selectedLocation: ILocationSizeGeneralInfo;
    @Input() currentUnitOfMeasure: string;
    @Input() displayedDifference: string;
    @Input() displayedDifferenceClass: string;

    TOTAL_OPERATIONAL_SIZE_TOOLTIP = TOTAL_OPERATIONAL_SIZE_TOOLTIP.split('  ');

    get totalOperationalDisplay(): number {
        const operational = this.locationSqmData?.location?.locationOperationalSize;
        const shopSize = this.locationSqmData?.location?.shopSize;
        return (
            pickShopSizeDisplayValue(
                operational?.totalOperationalSpace ?? shopSize?.totalCommercialSpace,
                operational?.totalOperationalSpaceSqf ?? shopSize?.totalCommercialSpaceSqf,
                this.currentUnitOfMeasure,
            ) ?? 0
        );
    }
}

