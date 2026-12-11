import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { HelperService } from 'app/core/services/helper.service';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { REASON_RGB_VALUE, UNMAPPED_SPACE } from 'app/shared/constants/right-panel-reasons.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationSizeOverviewEditableInputComponent } from '../location-size-overview-editable-input/location-size-overview-editable-input.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { NgStyle, NgClass } from '@angular/common';
import { MatInput } from '@angular/material/input';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { FormsModule } from '@angular/forms';
import { PreventUnwantedKeysDirective } from '../../../../../shared/directives/prevent-unwanted-keys.directive';
import { MatTooltip } from '@angular/material/tooltip';
import { MatOption } from '@angular/material/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RemoveSpacesPipe } from '../../../../../shared/pipes/remove-spaces.pipe';
import { IsShopSizeDisabledPipe } from '../../../../../shared/pipes/is-shop-size-disabled.pipe';
import { GetTooltipPipe } from '../../../../../shared/pipes/get-tooltip.pipe';
import { IsReasonVisiblePipe } from '../../../../../shared/pipes/is-reason-visible.pipe';

@Component({
    selector: 'jhi-location-size-overview-unmapped-space-edit',
    templateUrl: './location-size-overview-unmapped-space-edit.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [LocationSizeOverviewEditableInputComponent, MatFormField, MatLabel, NgStyle, MatInput, MatAutocompleteTrigger, FormsModule, PreventUnwantedKeysDirective, NgClass, MatTooltip, MatAutocomplete, MatOption, MatIconButton, MatSuffix, MatIcon, MatError, RemoveSpacesPipe, IsShopSizeDisabledPipe, GetTooltipPipe, IsReasonVisiblePipe]
})
export class LocationSizeOverviewUnmappedSpaceEditComponent {
    helperService = inject(HelperService);
    editableInputService = inject(LocationSizeOverviewEditableInputService);
    locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);

    @Input() unmappedSpaceFields: ILocationSizeRightPanelField[];
    @Input() locationSqmData: ILocationSqmInfo;
    @Input() currentUnitOfMeasure: string;
    @Input() unmappedSpaceReasonsOptions: string[];
    @Input() previousPeriodLocationSqmData!: ILocationSqmInfo;
    @Input() initialSqmData!: ILocationSqmInfo;

    @Output() valueChange = new EventEmitter<void>();

    @Output() fieldError = new EventEmitter<{
        field: ILocationSizeRightPanelField;
        error: string;
    }>();

    @Output() reasonChange = new EventEmitter<void>();

    @Output() getReasons = new EventEmitter<FocusEvent | string>();

    REASON_RGB_VALUE = REASON_RGB_VALUE;

    onValueChange(): void {
        this.valueChange.emit();
    }

    onFieldError(event: { field: ILocationSizeRightPanelField; error: string }): void {
        this.fieldError.emit(event);
    }

    onReasonChange(): void {
        this.reasonChange.emit();
    }

    onGetReasons(event: FocusEvent | string): void {
        this.getReasons.emit(event);
    }

    onFieldFocus(field: ILocationSizeRightPanelField, event: FocusEvent): void {
        if (field?.onFocus) {
            this.onGetReasons(event);
        }
    }

    onFieldBlur(field: ILocationSizeRightPanelField, event: FocusEvent): void {
        if (field?.onBlur) {
            this.onAutocompleteBlur(field, event);
        }
    }

    onAutocompleteBlur(field: ILocationSizeRightPanelField, event: FocusEvent): void {
        const reasonField = field?.reasonField;
        if (
            field?.field === UNMAPPED_SPACE &&
            field?.hasStringOptions &&
            !this.unmappedSpaceReasonsOptions?.includes(this.locationSqmData[reasonField])
        ) {
            this.locationSqmData[reasonField] = null;
        }

        if (typeof this.locationSqmData[reasonField] === 'string' && !field?.hasStringOptions) {
            this.locationSqmData[reasonField] = null;
        }
        this.reasonChange.emit();
    }

    clearReason(field: ILocationSizeRightPanelField): void {
        this.locationSqmData[field.reasonField] = null;
        this.onGetReasons('');
        this.reasonChange.emit();
    }
}
