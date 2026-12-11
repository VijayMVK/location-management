export interface ICityFilters {
    name?: string;
    country?: string;
}

export class CityFilters implements ICityFilters {
    constructor(public name?: string, public country?: string) {
        this.name = name;
        this.country = country;
    }
}
