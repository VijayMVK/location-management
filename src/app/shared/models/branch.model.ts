import { ICountry } from 'app/shared/models/country.model';

export interface IBranch {
    id?: number;
    code?: string;
    name?: string;
    description?: string;
    draft?: boolean;
    label?: string;
    country?: ICountry;
    branch?: IBranch;
}
