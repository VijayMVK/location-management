import { ICountry } from 'app/shared/models/country.model';

export interface ITransitLocationFilters {
    type?: any[];
    iata?: string;
    name?: string;
    country?: ICountry[];
    city?: string;
}

export class TransitLocationFilters implements ITransitLocationFilters {
    constructor(public type?: any[], public iata?: string, public name?: string, public country?: ICountry[], public city?: string) {
        this.type = type;
        this.iata = iata;
        this.name = name;
        this.country = country;
        this.city = city;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
