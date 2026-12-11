import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { fieldType, ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { HelperService } from 'app/core/services/helper.service';
import { LocationPanelSection, LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { NgClass, NgStyle, DecimalPipe } from '@angular/common';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { DigitsOnlyDirective } from '../../../../../shared/directives/digits-only.directive';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { GetColorPipe } from '../../../../../shared/pipes/get-color.pipe';
import { GetDescriptionPipe } from '../../../../../shared/pipes/get-description.pipe';
import { EditableInputFieldPropertyPipe } from '../../../../../shared/pipes/editable-input-field-property.pipe';
import { RemoveSpacesPipe } from '../../../../../shared/pipes/remove-spaces.pipe';
import { IsShopSizeDisabledPipe } from '../../../../../shared/pipes/is-shop-size-disabled.pipe';
import { GetTooltipPipe } from '../../../../../shared/pipes/get-tooltip.pipe';

@Component({
    selector: 'jhi-location-size-overview-editable-input',
    templateUrl: './location-size-overview-editable-input.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [NgClass, MatFormField, MatLabel, NgStyle, MatIcon, MatTooltip, MatInput, FormsModule, DigitsOnlyDirective, MatSuffix, MatError, DecimalPipe, UnitSymbolPipe, GetColorPipe, GetDescriptionPipe, EditableInputFieldPropertyPipe, RemoveSpacesPipe, IsShopSizeDisabledPipe, GetTooltipPipe]
})
export class LocationSizeOverviewEditableInputComponent {
    editableInputService = inject(LocationSizeOverviewEditableInputService);
    locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    helperService = inject(HelperService);

    @Input() field!: fieldType;
    @Input() panelSection!: LocationPanelSection;
    @Input() locationSqmData!: ILocationSqmInfo;
    @Input() currentUnitOfMeasure!: string;

    @Output() valueChange = new EventEmitter<void>();

    @Output() fieldError = new EventEmitter<{
        field: fieldType;
        error: string
    }>();

    /** Raw text while focused so `number: '1.2-2'` / toFixed do not rewrite keystrokes. */
    inputText = '';

    setFocus(field: fieldType, focused: boolean): void {
        this.editableInputService.setFocus(field, focused);
    }

    onInputChange(event: string, field: fieldType, panelSection: LocationPanelSection): void {
        this.inputText = event ?? '';
        this.updateValue(event, field, panelSection);
    }

    updateValue(event: string, field: fieldType, panelSection: LocationPanelSection): void {
        this.valueChange.emit();
        this.editableInputService.updateValue(
            event,
            field,
            panelSection,
            this.locationSqmData,
            this.currentUnitOfMeasure,
        );
    }

    addZero(event: { target: { value: string } }, field: fieldType, panelSection: LocationPanelSection): void {
        this.editableInputService.addZero(
            event,
            field,
            panelSection,
            this.locationSqmData,
            this.currentUnitOfMeasure,
        );
        this.valueChange.emit();
    }

    removeZero(event: { target: { value: string } }, field: fieldType, panelSection: LocationPanelSection): void {
        this.editableInputService.removeZero(
            event,
            field,
            panelSection,
            this.locationSqmData,
            this.currentUnitOfMeasure,
        );
    }

    setAbsoluteValue(
        event: { target: { value: number | string } },
        field: fieldType,
        panelSection: LocationPanelSection,
    ): void {
        this.editableInputService.setAbsoluteValue(
            event,
            field,
            panelSection,
            this.locationSqmData,
            this.currentUnitOfMeasure,
        );
    }

    onBlur(event: { target: { value: string } }, field: fieldType, panelSection: LocationPanelSection): void {
        const inputStr = event.target.value;
        this.inputText = '';
        this.setFocus(field, false);
        this.addZero(event, field, panelSection);
        this.setAbsoluteValue({ target: { value: inputStr } }, field, panelSection);
        let error = '';
        const inputValue = Number(inputStr?.split(',')?.join(''));
        if (Number.isNaN(inputValue) || inputValue?.toString()?.includes('+')) {
            error = 'Invalid number';
        }
        this.fieldError.emit({ field, error });
    }

    onFocus(event: { target: { value: string } }, field: fieldType, panelSection: LocationPanelSection): void {
        this.setFocus(field, true);
        this.removeZero(event, field, panelSection);
        const current = this.getDisplayValue();
        // Seed draft from model (or empty after removeZero cleared a 0) — never re-pipe while typing.
        this.inputText =
            current === null || current === undefined || Number(current) === 0
                ? ''
                : String(current);
    }

    getDisplayValue(): number {
        switch (this.panelSection) {
            case 'locationSqmCategories':
                return 'displayedArea' in this.field ? this.field.displayedArea : 0;
            case 'otherFohSqm':
                return 'displayedField' in this.field
                    ? this.locationSqmData?.otherFohSqm?.[this.field.displayedField]
                    : 0;
            case 'bohSqm':
                return 'displayedField' in this.field
                    ? this.locationSqmData?.bohSqm?.[this.field.displayedField]
                    : 0;
            case 'unmappedSpace':
                return 'displayedField' in this.field
                    ? this.locationSqmData?.[this.field.displayedField]
                    : 0;
            case 'fbProperty':
                return (this.field as ILocationSizeValue)?.displayedValue;
            default:
                return 0;
        }
    }
}
