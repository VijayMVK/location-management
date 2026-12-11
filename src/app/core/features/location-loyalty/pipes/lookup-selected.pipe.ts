import { Pipe, PipeTransform } from '@angular/core';
import { ILookup } from 'app/shared/models/lookup.model';

@Pipe({
    name: 'lookupSelected',
    pure: true,
    standalone: true
})
export class LookupSelectedPipe implements PipeTransform {
    transform(selectedValues: ILookup[] | null | undefined, item: ILookup): boolean {
        return !!selectedValues?.some(selected => selected?.id === item?.id);
    }
}
