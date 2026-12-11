import { Pipe, PipeTransform } from '@angular/core';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { ICountry } from 'app/shared/models/country.model';

@Pipe({
    name: 'paxCheck',
    standalone: true
})
export class PaxCheckPipe implements PipeTransform {

    transform(item: IRegion | ICountry | ICompany, selectedItems: IRegion[] | ICountry[] | ICompany[]): boolean {
        if (!item) {
            return false;
        }
        return selectedItems?.some(data => data?.id === item?.id) ?? false;
    }
}
