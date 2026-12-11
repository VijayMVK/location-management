export interface IDropdownResponse {
    id: number | string;
    name: string;
    code?: string;
}

export interface ILocationDropdowns {
    regions?: IDropdownResponse[];
    subregions?: IDropdownResponse[];
    clusters?: IDropdownResponse[];
    divisions?: IDropdownResponse[];
    countries?: IDropdownResponse[];
    companies?: IDropdownResponse[];
    businessUnits?: IDropdownResponse[];
    locationTypes?: IDropdownResponse[];
    requestStatuses?: IDropdownResponse[];
    shopStatuses?: IDropdownResponse[];
    locationStatuses?: IDropdownResponse[];
    reportingActiveStatuses?: IDropdownResponse[];
    wasCopiedOptions?: IDropdownResponse[];
}

