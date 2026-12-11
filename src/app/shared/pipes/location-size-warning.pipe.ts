import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'locationSizeWarning',
    pure: true,
    standalone: true
})
export class LocationSizeWarningPipe implements PipeTransform {
    transform(location: { totalCommercialSpace?: unknown; totalSqm?: unknown }): boolean {
        if (!location) {
            return false;
        }
        const spaceType = typeof location.totalCommercialSpace;
        const totalSqmType = typeof location.totalSqm;
        return (
            (location.totalCommercialSpace && totalSqmType !== 'number') ||
            (spaceType === 'number' && totalSqmType === 'number' && location.totalSqm !== location.totalCommercialSpace)
        );
    }
}
