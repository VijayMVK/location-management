import { IRegion } from 'app/shared/models/region.model'

export interface ICompanyRegionResponseType {
    countryId: number;
    regions: IRegion[];
}

export interface ICompanySubregionResponseType {
    countryId: number;
    subregions: IRegion[];
}

export interface IHasOpenLocationsResponseType {
    hasOpenLocations: boolean;
}