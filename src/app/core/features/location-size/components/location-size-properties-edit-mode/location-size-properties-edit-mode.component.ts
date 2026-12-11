import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ILocationSizeRightPanelField } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { LocationSizeOverviewEditableInputComponent } from '../location-size-overview-editable-input/location-size-overview-editable-input.component';

@Component({
    selector: 'location-size-properties-edit-mode',
    templateUrl: './location-size-properties-edit-mode.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [LocationSizeOverviewEditableInputComponent]
})
export class LocationSizePropertiesEditModeComponent {
    @Input() properties: ILocationSizeValue[] = [];
    @Input() unitOfMeasure: string = '';
    @Input() locationSqmData: ILocationSqmInfo;
    @Output() valueChange = new EventEmitter<void>();

    @Output() fieldError = new EventEmitter<{ field: any; error: string; }>();

    constructor() { }

    updateValue(): void {
        this.valueChange.emit();
    }

    handleFieldError(event: { field: ILocationSizeRightPanelField; error: string }): void {
        this.fieldError.emit(event);
    }
}
