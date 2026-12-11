import { Pipe, PipeTransform } from '@angular/core';
import { isLayoutDetailsValid } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

export { isLayoutDetailsValid } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isLayoutDetailsValid',
    standalone: true
})
export class IsLayoutDetailsValidPipe implements PipeTransform {
    transform(layoutCad: string, versionLayoutStatus: string): boolean {
        return isLayoutDetailsValid(layoutCad, versionLayoutStatus);
    }
}
