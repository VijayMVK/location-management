export interface ILocationBrandFilters {
    locationBrand?: string;
    displayBrand?: string;
    brandRegion?: string;
}

export class LocationBrandFilters implements ILocationBrandFilters {
    constructor(public locationBrand?: string, public displayBrand?: string, public brandRegion?: string) {
        this.locationBrand = locationBrand;
        this.displayBrand = displayBrand;
        this.brandRegion = brandRegion;
    }
}
