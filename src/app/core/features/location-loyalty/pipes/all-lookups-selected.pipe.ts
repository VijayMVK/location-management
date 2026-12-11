import { Pipe, PipeTransform } from '@angular/core';
import { ILookup } from 'app/shared/models/lookup.model';

@Pipe({
    name: 'allLookupsSelected',
    pure: true,
    standalone: true
})
export class AllLookupsSelectedPipe implements PipeTransform {
    transform(selectedValues: ILookup[] | null | undefined, allOptions: ILookup[] | null | undefined): boolean {
        if (!selectedValues?.length || !allOptions?.length) {
             return false;
         }
         const selectedIds = new Set(selectedValues.map(v => v?.id));
         return allOptions.every(option => selectedIds.has(option?.id));
    }
}
