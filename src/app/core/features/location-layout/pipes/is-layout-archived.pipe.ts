import { Pipe, PipeTransform } from '@angular/core';
import { isLayoutArchived } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';

@Pipe({
    name: 'isLayoutArchived',
    pure: true,
    standalone: true
})
export class IsLayoutArchivedPipe implements PipeTransform {
    transform(layoutVersion: ILayoutVersion): boolean {
        return isLayoutArchived(layoutVersion);
    }
}
