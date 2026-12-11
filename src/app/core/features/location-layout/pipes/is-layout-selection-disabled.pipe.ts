import { Pipe, PipeTransform } from '@angular/core';
import { ILocationLayoutGeneralInfo } from 'app/core/features/location-layout/models/location-layout-general-info.model';

export function isLayoutSelectionDisabled(location: ILocationLayoutGeneralInfo): boolean {
    return !location?.locationLayoutId;
}

@Pipe({
    name: 'isLayoutSelectionDisabled',
    pure: true,
    standalone: true
})
export class IsLayoutSelectionDisabledPipe implements PipeTransform {
    transform(location: ILocationLayoutGeneralInfo): boolean {
        return isLayoutSelectionDisabled(location);
    }
}
