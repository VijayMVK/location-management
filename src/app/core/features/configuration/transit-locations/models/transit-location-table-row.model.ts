import { ICountry } from 'app/shared/models/country.model';
import { ITerminal } from 'app/shared/models/terminal.model';
import { ICity } from 'app/shared/models/city.model';

export interface ITransitLocationRow {
    id?: number;
    name?: string;
    type?: any;
    iata?: string;
    country?: ICountry;
    cities?: ICity[];
    terminals?: ITerminal[];
}
