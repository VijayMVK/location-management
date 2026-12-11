import { ICountry } from 'app/shared/models/country.model';

export interface IRegion {
    id?: number;
    regionId?: number;
    code?: string;
    name?:string;
    description?: string;
    country?: ICountry;
    subregions?: IRegion[];
    label?: string;
    shortName?: string;
}

export class Region implements IRegion {
    constructor(public id?: number, public code?: string, public description?: string, public country?: ICountry) {}
}
