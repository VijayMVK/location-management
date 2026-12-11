export interface IReportConfiguration {
    allLocationsSelected?: boolean;
    allPeriodsSelected?: boolean;
    subregions?: number[];
    countries?: number[];
    companies?: number[];
    operations?: number[];
    fromDate: string;
    toDate: string;
}

export interface ICountryParameter {
    subregions: number[];
    countries: number[];
}

export interface IOperationsParameter {
    countries: number[];
    companies: number[];
}
