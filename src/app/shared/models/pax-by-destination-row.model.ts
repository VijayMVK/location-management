import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { ICountry } from 'app/shared/models/country.model';
import { IOperation } from './operation.model';
import { IPaxPeriodColumn } from './pax-table-period.model';

export interface IPaxByDestinationRow {
    id?: number;
    subregion?: IRegion;
    country?: ICountry;
    company?: ICompany;
    operation?: IOperation;
    destinationCountry?: ICountry;
    periods?: IPaxPeriodColumn[];
}
