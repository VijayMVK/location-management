import { IManagementCountry } from 'app/shared/models/country.model';
import { ICity } from 'app/shared/models/city.model';
import { ITerminal } from 'app/shared/models/terminal.model';

export interface ITransitLocation {
    id?: number;
    description?: string;
    userUpdated?: boolean;
    type?: any;
    iata?: string;
    name?: string;
    country?: IManagementCountry;
    cities?: ICity[];
    terminals?: ITerminal[];
}
