import { Pipe, PipeTransform } from '@angular/core';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { ILocationSqmInfo } from '../models/location-sqm-info.model';

@Pipe({
    name: 'hasAnyFormChanges',
    pure: true,
    standalone: true
})
export class HasAnyFormChangesPipe implements PipeTransform {
    transform(initialSqmData: ILocationSqmInfo, locationSqmData: ILocationSqmInfo, changeCounter: number, isCheckingInProgress: boolean): boolean {
        if (isCheckingInProgress) {
            return false;
        }

        if (!initialSqmData || !locationSqmData || !changeCounter) {
            return false;
        }

        if (locationSqmData.location.businessType === BUSINESS_TYPE.RETAIL) {
            return this.checkRetailChanges(initialSqmData, locationSqmData);
        } else {
            return this.checkFBChanges(initialSqmData, locationSqmData);
        }
    }

    private checkFBChanges(initialSqmData: ILocationSqmInfo, locationSqmData: ILocationSqmInfo): boolean {
        const hasChangeUnmappedSpace = this.hasUnmappedSpaceChange(initialSqmData, locationSqmData);
        if (hasChangeUnmappedSpace && !this.hasUnmappedSpaceReason(locationSqmData)) {
            return false;
        }

        const initialValues = (initialSqmData.sizeValues ?? []).map(
            s => s.displayedValue ?? s.propertyValueSqf ?? s.propertyValue,
        );
        const actualValues = (locationSqmData.sizeValues ?? []).map(
            s => s.displayedValue ?? s.propertyValueSqf ?? s.propertyValue,
        );
        const hasSizeValueEdit =
            !_isEqual(initialValues, actualValues) ||
            !!(locationSqmData.sizeValues ?? []).some(s => s?.editedIn);

        return hasSizeValueEdit || hasChangeUnmappedSpace;
    }

    private checkRetailChanges(initialSqmData: ILocationSqmInfo, locationSqmData: ILocationSqmInfo) {
        // Compare active-unit display values (and editedIn), not only SQM companions —
        // SQF edits update displayedArea / *Displayed / *Sqf and would never enable Save otherwise.
        const initialCategories = initialSqmData?.locationSqmCategories?.map(
            c => c?.displayedArea ?? c?.area,
        );
        const actualCategories = locationSqmData?.locationSqmCategories?.map(
            c => c?.displayedArea ?? c?.area,
        );
        const hasChangeInCategories =
            !_isEqual(initialCategories, actualCategories) ||
            !!locationSqmData?.locationSqmCategories?.some(c => c?.editedIn);

        const initialOtherFoh = OTHER_FOH_FIELDS.map(
            f =>
                initialSqmData?.otherFohSqm?.[f.displayedField] ??
                initialSqmData?.otherFohSqm?.[f.field],
        );
        const actualOtherFoh = OTHER_FOH_FIELDS.map(
            f =>
                locationSqmData?.otherFohSqm?.[f.displayedField] ??
                locationSqmData?.otherFohSqm?.[f.field],
        );
        const hasChangeOtherFoh =
            !_isEqual(initialOtherFoh, actualOtherFoh) ||
            !!locationSqmData?.otherFohSqm?.marketingPromotionsEditedIn ||
            !!locationSqmData?.otherFohSqm?.cashPosEditedIn ||
            !!locationSqmData?.otherFohSqm?.walkwayEditedIn;

        const initialBackOfHouse = BOH_FIELDS.map(
            f => initialSqmData?.bohSqm?.[f.displayedField] ?? initialSqmData?.bohSqm?.[f.field],
        );
        const actualBackOfHouse = BOH_FIELDS.map(
            f => locationSqmData?.bohSqm?.[f.displayedField] ?? locationSqmData?.bohSqm?.[f.field],
        );
        const hasChangeBackOfHouse =
            !_isEqual(initialBackOfHouse, actualBackOfHouse) ||
            !!locationSqmData?.bohSqm?.storageEditedIn;

        const hasChangeUnmappedSpace = this.hasUnmappedSpaceChange(initialSqmData, locationSqmData);
        if (hasChangeUnmappedSpace && !this.hasUnmappedSpaceReason(locationSqmData)) {
            return false;
        }

        return (
            hasChangeInCategories ||
            hasChangeOtherFoh ||
            hasChangeBackOfHouse ||
            hasChangeUnmappedSpace
        );
    }

    private hasUnmappedSpaceChange(
        initialSqmData: ILocationSqmInfo,
        locationSqmData: ILocationSqmInfo,
    ): boolean {
        const initialUnmappedSpace = UNMAPPED_SPACE_FIELDS.map(
            f => initialSqmData?.[f.displayedField] ?? initialSqmData?.[f.field],
        );
        const actualUnmappedSpace = UNMAPPED_SPACE_FIELDS.map(
            f => locationSqmData?.[f.displayedField] ?? locationSqmData?.[f.field],
        );
        return (
            !_isEqual(initialUnmappedSpace, actualUnmappedSpace) ||
            !!locationSqmData?.unmappedSpaceEditedIn
        );
    }

    private hasUnmappedSpaceReason(locationSqmData: ILocationSqmInfo): boolean {
        return UNMAPPED_SPACE_FIELDS.map(f => locationSqmData?.[f.reasonField]).every(
            reason => !!reason,
        );
    }
}
