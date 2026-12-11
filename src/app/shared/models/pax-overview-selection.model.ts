import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { ICountry } from 'app/shared/models/country.model';

export interface IPaxOverviewSelection {
    subregions?: IRegion[];
    countries?: ICountry[];
    companies?: ICompany[];
}
