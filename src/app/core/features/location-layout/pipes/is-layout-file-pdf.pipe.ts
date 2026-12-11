import { Pipe, PipeTransform } from '@angular/core';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';

@Pipe({
    name: 'isLayoutFilePdf',
    pure: true,
    standalone: true
})
export class IsLayoutFilePdfPipe implements PipeTransform {
    transform(file: ILayoutFile): boolean {
        return !!file && !!file.fileType && file.fileType.toLowerCase() === 'pdf';
    }
}
