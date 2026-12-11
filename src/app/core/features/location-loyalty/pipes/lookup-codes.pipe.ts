import { Pipe, PipeTransform } from '@angular/core';
import { ILookup } from 'app/shared/models/lookup.model';

@Pipe({
    name: 'lookupCodes',
    pure: true,
    standalone: true
})
export class LookupCodesPipe implements PipeTransform {
    transform(lookups: ILookup[] | null | undefined): string {
        return lookups?.map(lookup => lookup?.code).filter(Boolean).join(', ') ?? '';
    }
}
