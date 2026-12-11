import { Pipe, PipeTransform } from '@angular/core';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';

@Pipe({
    name: 'isReasonVisible',
    pure: true,
    standalone: true
})
export class IsReasonVisiblePipe implements PipeTransform {
    transform(
        currentValue: number,
        panelSection: string,
        locationSqmData: ILocationSqmInfo,
        previousPeriodLocationSqmData: ILocationSqmInfo,
        initialSqmData: ILocationSqmInfo
    ): boolean {
        if (!this.isValidNumber(currentValue)) {
            return false;
        }
        if (!previousPeriodLocationSqmData) {
            return true;
        }

        if (
            panelSection === 'unmappedSpace' &&
            (locationSqmData?.unmappedSpaceDisplayed ?? locationSqmData?.unmappedSpace) !== null
        ) {
            return this.hasChangeUnmappedSpace(initialSqmData, locationSqmData);
        }
        return false;
    }

    private isValidNumber(value: number | string): boolean {
        if (value === undefined || value === null || value === '') {
            return false;
        }
        if (typeof value === 'number') {
            return !Number.isNaN(value);
        }
        if (typeof value === 'string') {
            return !Number.isNaN(Number(value));
        }
        return false;
    };

    private hasChangeUnmappedSpace(initialSqmData: ILocationSqmInfo, locationSqmData: ILocationSqmInfo): boolean {
        // Compare the active-unit display values (and editedIn), not only SQM `unmappedSpace`.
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
}
