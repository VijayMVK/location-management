import { Injectable } from '@angular/core';
import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { fieldType, ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
export type LocationPanelSection = 'locationSqmCategories' | 'otherFohSqm' | 'bohSqm' | 'unmappedSpace' | 'fbProperty';

export interface ILocationSizeRightPanelField {
    field: string;
    displayedField?: string;
}

@Injectable()
export class LocationSizeOverviewEditableInputService {
    isCategory(field: ILocationSizeRightPanelField | ILocationSqmCategory): field is ILocationSqmCategory {
        return (field as ILocationSqmCategory)?.category !== undefined;
    }

    isPanelField(field: ILocationSizeRightPanelField | ILocationSqmCategory): field is ILocationSizeRightPanelField {
        return (field as ILocationSizeRightPanelField)?.field !== undefined;
    }

    updateValue(
        $event: string | number | { target: { value: string } },
        field: fieldType,
        panelSection: string,
        locationSqmData: ILocationSqmInfo,
        unitOfMeasure: string = SQM_VALUE,
    ): void {
        let rawValue: string;
        if (typeof $event === 'number') {
            rawValue = $event.toString();
        } else if (typeof $event === 'string') {
            rawValue = $event;
        } else {
            rawValue = $event?.target?.value;
        }
        if (!rawValue) return;
        const value = Number(this.parseNumericInput(rawValue).toFixed(2));
        const unit = unitOfMeasure || SQM_VALUE;
        switch (panelSection) {
            case 'locationSqmCategories': {
                this.updateCategoryValue(locationSqmData, field, value, unit);
                break;
            }
            case 'otherFohSqm':
                this.updateFohValue(locationSqmData, field, value, unit);
                break;
            case 'bohSqm':
                this.updateBohValue(locationSqmData, field, value, unit);
                break;
            case 'unmappedSpace':
                this.updateUnmappedSpaceValue(locationSqmData, value, unit);
                break;
            case 'fbProperty':
                this.updateFbPropertyValue(locationSqmData, field, value, unit);
                break;
        }
    }

    private updateFbPropertyValue(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        value: number,
        unitOfMeasure: string,
    ) {
        if (!locationSqmData) return;
        const sizeValue = field as ILocationSizeValue;
        sizeValue.displayedValue = value;
        sizeValue.editedIn = unitOfMeasure === SQFT_VALUE ? SQFT_VALUE : SQM_VALUE;
        if (unitOfMeasure === SQFT_VALUE) {
            sizeValue.propertyValueSqf = value;
        } else {
            sizeValue.propertyValue = value;
        }
    }

    private updateUnmappedSpaceValue(locationSqmData: ILocationSqmInfo, value: number, unitOfMeasure: string) {
        if (!locationSqmData) return;
        locationSqmData.unmappedSpaceDisplayed = value;
        locationSqmData.unmappedSpaceEditedIn = unitOfMeasure === SQFT_VALUE ? SQFT_VALUE : SQM_VALUE;
        if (unitOfMeasure === SQFT_VALUE) {
            locationSqmData.unmappedSpaceSqf = value;
        } else {
            locationSqmData.unmappedSpace = value;
        }
    }

    private updateBohValue(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        value: number,
        unitOfMeasure: string,
    ) {
        if (!locationSqmData?.bohSqm || !this.isPanelField(field)) return;
        locationSqmData.bohSqm[field.displayedField] = value;
        locationSqmData.bohSqm[`${field.field}EditedIn`] = unitOfMeasure === SQFT_VALUE ? SQFT_VALUE : SQM_VALUE;
        if (unitOfMeasure === SQFT_VALUE) {
            locationSqmData.bohSqm[`${field.field}Sqf`] = value;
        } else {
            locationSqmData.bohSqm[field.field] = value;
        }
    }

    private updateFohValue(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        value: number,
        unitOfMeasure: string,
    ) {
        if (!locationSqmData?.otherFohSqm || !this.isPanelField(field)) return;
        locationSqmData.otherFohSqm[field.displayedField] = value;
        locationSqmData.otherFohSqm[`${field.field}EditedIn`] =
            unitOfMeasure === SQFT_VALUE ? SQFT_VALUE : SQM_VALUE;
        if (unitOfMeasure === SQFT_VALUE) {
            locationSqmData.otherFohSqm[`${field.field}Sqf`] = value;
        } else {
            locationSqmData.otherFohSqm[field.field] = value;
        }
    }

    private updateCategoryValue(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        value: number,
        unitOfMeasure: string,
    ) {
        const selectedCategory = locationSqmData?.locationSqmCategories?.find(
            category => category?.category?.code === (field as any)?.category?.code,
        );
        if (!selectedCategory) return;
        selectedCategory.displayedArea = value;
        selectedCategory.editedIn = unitOfMeasure === SQFT_VALUE ? SQFT_VALUE : SQM_VALUE;
        if (unitOfMeasure === SQFT_VALUE) {
            selectedCategory.areaSqf = value;
        } else {
            selectedCategory.area = value;
        }
    }

    setFocus(field: { focused?: boolean }, focused: boolean): void {
        if (field) {
            field.focused = focused;
        }
    }

    addZero(
        $event: { target: { value: string } },
        field: fieldType,
        panelSection: string,
        locationSqmData: ILocationSqmInfo,
        unitOfMeasure: string = SQM_VALUE,
    ): void {
        if ($event?.target?.value !== '') return;
        this.updateValue(0, field, panelSection, locationSqmData, unitOfMeasure);
    }

    removeZero(
        $event: { target: { value: string } },
        field: fieldType,
        panelSection: string,
        locationSqmData: ILocationSqmInfo,
        unitOfMeasure: string = SQM_VALUE,
    ): void {
        if (Number($event?.target?.value) !== 0) return;

        switch (panelSection) {
            case 'locationSqmCategories':
                this.clearCategoryZero(locationSqmData, field, unitOfMeasure);
                break;
            case 'otherFohSqm':
                this.clearPanelFieldZero(
                    locationSqmData?.otherFohSqm as Record<string, number | null | undefined>,
                    field,
                    unitOfMeasure,
                );
                break;
            case 'bohSqm':
                this.clearPanelFieldZero(
                    locationSqmData?.bohSqm as Record<string, number | null | undefined>,
                    field,
                    unitOfMeasure,
                );
                break;
            case 'unmappedSpace':
                this.clearUnmappedSpaceZero(locationSqmData, unitOfMeasure);
                break;
            case 'fbProperty':
                this.clearFbPropertyZero(locationSqmData, field, unitOfMeasure);
                break;
        }
    }

    private clearCategoryZero(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        unitOfMeasure: string,
    ): void {
        const selectedCategory = locationSqmData?.locationSqmCategories?.find(
            category => category?.category?.code === (field as ILocationSqmCategory)?.category?.code,
        );
        if (!selectedCategory) return;
        selectedCategory.displayedArea = null;
        if (unitOfMeasure === SQFT_VALUE) {
            selectedCategory.areaSqf = null;
        } else {
            selectedCategory.area = null;
        }
    }

    private clearPanelFieldZero(
        obj: Record<string, number | null | undefined> | undefined,
        field: fieldType,
        unitOfMeasure: string,
    ): void {
        if (!obj || !this.isPanelField(field)) return;
        obj[field.displayedField] = null;
        if (unitOfMeasure === SQFT_VALUE) {
            obj[`${field.field}Sqf`] = null;
        } else {
            obj[field.field] = null;
        }
    }

    private clearUnmappedSpaceZero(locationSqmData: ILocationSqmInfo, unitOfMeasure: string): void {
        if (!locationSqmData) return;
        locationSqmData.unmappedSpaceDisplayed = null;
        if (unitOfMeasure === SQFT_VALUE) {
            locationSqmData.unmappedSpaceSqf = null;
        } else {
            locationSqmData.unmappedSpace = null;
        }
    }

    private clearFbPropertyZero(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        unitOfMeasure: string,
    ): void {
        if (!locationSqmData) return;
        const sizeValue = field as ILocationSizeValue;
        sizeValue.displayedValue = null;
        if (unitOfMeasure === SQFT_VALUE) {
            sizeValue.propertyValueSqf = null;
        } else {
            sizeValue.propertyValue = null;
        }
    }

    private parseNumericInput(raw: string | number | null | undefined): number {
        if (raw == null || raw === '') return Number.NaN;
        if (typeof raw === 'number') return raw;
        let stripped = '';
        for (let i = 0; i < raw.length; i++) {
            if (raw.charAt(i) !== ',') {
                stripped += raw.charAt(i);
            }
        }
        return Number(stripped);
    }

    private applyAbsoluteAndRound(value: number): number {
        return Number(Math.abs(Number(value) || 0).toFixed(2));
    }

    /**
     * On blur: round/abs the displayed value only.
     * Never copy SQM `area`/`field` onto the displayed value — that wiped SQF on blur.
     */
    setAbsoluteValue(
        $event: { target: { value: number | string } },
        field: fieldType,
        panelSection: string,
        locationSqmData: ILocationSqmInfo,
        unitOfMeasure: string = SQM_VALUE,
    ): void {
        const raw = $event?.target?.value;
        const numericInput = this.parseNumericInput(raw);
        const rounded = this.applyAbsoluteAndRound(
            Number.isFinite(numericInput) ? numericInput : 0,
        );

        switch (panelSection) {
            case 'locationSqmCategories':
                this.setAbsoluteForCategory(locationSqmData, field, rounded, unitOfMeasure);
                break;
            case 'otherFohSqm':
                this.setAbsoluteForPanelField(
                    locationSqmData?.otherFohSqm as Record<string, number>,
                    field,
                    rounded,
                    unitOfMeasure,
                );
                break;
            case 'bohSqm':
                this.setAbsoluteForPanelField(
                    locationSqmData?.bohSqm as Record<string, number>,
                    field,
                    rounded,
                    unitOfMeasure,
                );
                break;
            case 'unmappedSpace':
                this.setAbsoluteForUnmappedSpace(locationSqmData, rounded, unitOfMeasure);
                break;
            case 'fbProperty':
                this.setAbsoluteForFbProperty(locationSqmData, field, rounded, unitOfMeasure);
                break;
        }
    }

    private setAbsoluteForFbProperty(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        rounded: number,
        unitOfMeasure: string,
    ) {
        if (!locationSqmData) return;
        const sizeValue = field as ILocationSizeValue;
        sizeValue.displayedValue = rounded;
        if (unitOfMeasure === SQFT_VALUE) {
            sizeValue.propertyValueSqf = rounded;
        } else {
            sizeValue.propertyValue = rounded;
        }
    }

    private setAbsoluteForUnmappedSpace(
        locationSqmData: ILocationSqmInfo,
        rounded: number,
        unitOfMeasure: string,
    ) {
        if (!locationSqmData) return;
        locationSqmData.unmappedSpaceDisplayed = rounded;
        if (unitOfMeasure === SQFT_VALUE) {
            locationSqmData.unmappedSpaceSqf = rounded;
        } else {
            locationSqmData.unmappedSpace = rounded;
        }
    }

    private setAbsoluteForPanelField(
        obj: Record<string, number> | undefined,
        field: fieldType,
        rounded: number,
        unitOfMeasure: string,
    ) {
        if (!obj || !this.isPanelField(field)) return;
        obj[field.displayedField] = rounded;
        if (unitOfMeasure === SQFT_VALUE) {
            obj[`${field.field}Sqf`] = rounded;
        } else {
            obj[field.field] = rounded;
        }
    }

    private setAbsoluteForCategory(
        locationSqmData: ILocationSqmInfo,
        field: fieldType,
        rounded: number,
        unitOfMeasure: string,
    ) {
        const selectedCategory = locationSqmData?.locationSqmCategories?.find(
            category => category?.category?.code === (field as any)?.category?.code,
        );
        if (!selectedCategory) return;
        selectedCategory.displayedArea = rounded;
        if (unitOfMeasure === SQFT_VALUE) {
            selectedCategory.areaSqf = rounded;
        } else {
            selectedCategory.area = rounded;
        }
    }
}
