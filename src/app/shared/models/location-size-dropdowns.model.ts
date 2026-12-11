export interface IDropdownResponse {
    id: number | string;
    code?: string;
    name?: string;
}

export interface ILocationSizeDropdowns {
    companies: IDropdownResponse[];
    countries: IDropdownResponse[];
    regions: IDropdownResponse[];
    subregions: IDropdownResponse[];
    locationTypes: IDropdownResponse[];
    locationStatuses: IDropdownResponse[];
    reportingActiveStatuses: IDropdownResponse[];
    dataAccuracyStatuses: IDropdownResponse[];
}