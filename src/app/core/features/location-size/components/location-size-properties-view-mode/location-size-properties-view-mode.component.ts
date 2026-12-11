import { Component, Input } from '@angular/core';
import { ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';
import { MatTooltip } from '@angular/material/tooltip';
import { DecimalPipe } from '@angular/common';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { GetDescriptionPipe } from '../../../../../shared/pipes/get-description.pipe';

@Component({
    selector: 'location-size-properties-view-mode',
    templateUrl: './location-size-properties-view-mode.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [MatTooltip, DecimalPipe, UnitSymbolPipe, GetDescriptionPipe]
})
export class LocationSizePropertiesViewModeComponent {
    @Input() properties: ILocationSizeValue[] = [];
    @Input() unitOfMeasure: string;
}
