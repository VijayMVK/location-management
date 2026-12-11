import { ILookup } from './lookup.model';
import { IRegion } from './region.model';

export interface CompanySummary {
    readonly id?: number;
    readonly code?: string;
    readonly name?: string;
    label?: string;
}

export interface ICompany extends CompanySummary {
    group?: string;
    description?: string;
    region?: IRegion;
    subregion?: IRegion;
    businessUnit?: ILookup;
    countryId?: number;
    subregionId?: number;
    companyStatus?: ILookup;
}
