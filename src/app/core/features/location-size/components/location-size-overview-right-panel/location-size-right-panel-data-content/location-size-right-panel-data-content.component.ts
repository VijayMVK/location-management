import { Component, Input, OnInit, inject } from '@angular/core';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { UNMAPPED_SPACE_FORMULA_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { NgStyle, DecimalPipe } from '@angular/common';
import { LocationSizeOverviewUnmappedSpaceViewComponent } from '../../location-size-overview-unmapped-space-view/location-size-overview-unmapped-space-view.component';
import { UnitSymbolPipe } from '../../../../../../shared/pipes/unit-symbol.pipe';
import { IsTradingOrNonTradingAreaPipe } from '../../../../../../shared/pipes/is-trading-or-non-trading-area.pipe';
import { GetColorPipe } from '../../../../../../shared/pipes/get-color.pipe';

@Component({
    selector: 'jhi-location-size-right-panel-data-content',
    templateUrl: './location-size-right-panel-data-content.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [NgStyle, LocationSizeOverviewUnmappedSpaceViewComponent, DecimalPipe, UnitSymbolPipe, IsTradingOrNonTradingAreaPipe, GetColorPipe]
})
export class LocationSizeRightPanelDataContentComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);

    @Input() locationSqmData: ILocationSqmInfo;
    @Input() unitOfMeasure: string;

    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
    locationSizeOtherFohFields: ILocationSizeRightPanelField[];
    locationSizeBohFields: ILocationSizeRightPanelField[];
    locationSizeUnmappedSpaceFields: ILocationSizeRightPanelField[];

    ngOnInit() {
        this.locationSizeOtherFohFields = OTHER_FOH_FIELDS;
        this.locationSizeBohFields = BOH_FIELDS;
        this.locationSizeUnmappedSpaceFields = UNMAPPED_SPACE_FIELDS;
    }

}
