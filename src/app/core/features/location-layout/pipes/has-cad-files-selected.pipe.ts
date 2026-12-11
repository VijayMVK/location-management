import { Pipe, PipeTransform } from '@angular/core';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';

@Pipe({
    name: 'hasCADFilesSelected',
    pure: true,
    standalone: true
})
export class HasCADFilesSelectedPipe implements PipeTransform {
    transform(selectedFiles: ILayoutFile[]): boolean {
        return !!selectedFiles && selectedFiles.some(file => file.fileType && file.fileType.toLowerCase() !== 'pdf');
    }
}
