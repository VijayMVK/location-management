import { ICountry } from 'app/shared/models/country.model';

export interface ICity {
    id?: number;
    name?: string;
    label?: string;
    country?: ICountry;
    draft?: boolean;
}
