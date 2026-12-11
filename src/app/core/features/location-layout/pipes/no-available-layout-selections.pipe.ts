import { Pipe, PipeTransform } from '@angular/core';
import { ILocationLayoutGeneralInfo } from 'app/core/features/location-layout/models/location-layout-general-info.model';
import { isLayoutSelectionDisabled } from 'app/core/features/location-layout/pipes/is-layout-selection-disabled.pipe';

@Pipe({
    name: 'noAvailableLayoutSelections',
    pure: true,
    standalone: true
})
export class NoAvailableLayoutSelectionsPipe implements PipeTransform {
    transform(tableRows: ILocationLayoutGeneralInfo[]): boolean {
        const availableSelections = tableRows?.filter(row => !isLayoutSelectionDisabled(row));
        return !availableSelections?.length;
    }
}
