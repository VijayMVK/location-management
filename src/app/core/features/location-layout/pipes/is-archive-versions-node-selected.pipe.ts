import { Pipe, PipeTransform } from '@angular/core';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { isArchiveVersionsNodeSelected } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

export { isArchiveVersionsNodeSelected } from 'app/core/features/location-layout/pipes/layout-pipes.utils';

@Pipe({
    name: 'isArchiveVersionsNodeSelected',
    standalone: true
})
export class IsArchiveVersionsNodeSelectedPipe implements PipeTransform {
    transform(layoutVersion: ILayoutVersion): boolean {
        return isArchiveVersionsNodeSelected(layoutVersion);
    }
}
