export interface ILocationSizeKPI {
    locationsWithSizeWarnings?: number;
    totalActiveLocations?: number;
    totalActiveSqm?: number;
    totalActiveSqmFoh?: number;
    totalActiveSqmBoh?: number;
    locationsWithoutSqm?: number;
}

export class LocationSizeKPI implements ILocationSizeKPI {
    constructor(
        public locationsWithSizeWarnings?: number,
        public totalActiveLocations?: number,
        public totalActiveSqm?: number,
        public totalActiveSqmFoh?: number,
        public totalActiveSqmBoh?: number,
        public locationsWithoutSqm?: number
    ) {
        this.locationsWithSizeWarnings = locationsWithSizeWarnings || 0;
        this.totalActiveLocations = totalActiveLocations || 0;
        this.totalActiveSqm = totalActiveSqm || 0;
        this.totalActiveSqmFoh = totalActiveSqmFoh || 0;
        this.totalActiveSqmBoh = totalActiveSqmBoh || 0;
        this.locationsWithoutSqm = locationsWithoutSqm || 0;
    }
}
