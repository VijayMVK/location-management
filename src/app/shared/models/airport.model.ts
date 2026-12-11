import { ICountry } from 'app/shared/models/country.model';
import {ICity} from 'app/shared/models/city.model';
import { IAirportType } from 'app/shared/models/airport-type.model';

export interface IAirport {
    id?: number;
    iata?: string;
    name?: string;
    city?: ICity;
    cities?: ICity[];
    country?: ICountry;
    countryCodeIso3?: string;
    label?: string;
    type?: IAirportType;
}
