import { Component, Input, inject } from '@angular/core';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { UNMAPPED_SPACE_FORMULA_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { NgStyle, NgClass, DecimalPipe } from '@angular/common';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';

@Component({
    selector: 'jhi-location-size-overview-unmapped-space-view',
    templateUrl: './location-size-overview-unmapped-space-view.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [MatIcon, MatTooltip, NgStyle, NgClass, DecimalPipe, UnitSymbolPipe]
})
export class LocationSizeOverviewUnmappedSpaceViewComponent {
    locationManagementTrackByService = inject(LocationManagementTrackByService);

    @Input() unmappedSpaceFields: ILocationSizeRightPanelField[];
    @Input() locationSqmData: ILocationSqmInfo;
    @Input() unitOfMeasure: string;
    @Input() isFbPanel: boolean;
    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
}
