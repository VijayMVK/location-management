import { ICluster } from './cluster.model';
import { IDropdownResponse } from 'app/shared/models/location-size-dropdowns.model';


export interface ILocationSizeOverviewFilters {
    name?: string;
    dataAccuracyStatus?: IDropdownResponse[];
    reportingActiveStatus?: IDropdownResponse[];
    locationType?: IDropdownResponse[];
    globalShopCode?: string;
    localShopCode?: string;
    hfmCode?: string;
    cluster?: ICluster[];
    country?: IDropdownResponse[];
    company?: IDropdownResponse[];
    locationStatus?: IDropdownResponse[];
    shopGrade?: string;
    operation?: string;
    airport?: string;
    terminal?: string;
    totalCommercialSpace?: number;
    lastModifiedBy?: string;
    lastModifiedDate?: Date[];
}

export class LocationSizeOverviewFilters implements ILocationSizeOverviewFilters {
    constructor(
        public name?: string,
        public locationType?: IDropdownResponse[],
        public globalShopCode?: string,
        public localShopCode?: string,
        public hfmShopCode?: string,
        public cluster?: ICluster[],
        public country?: IDropdownResponse[],
        public company?: IDropdownResponse[],
        public locationStatus?: IDropdownResponse[],
        public shopGrade?: string,
        public operation?: string,
        public airport?: string,
        public terminal?: string,
        public totalCommercialSpace?: number,
        public lastModifiedBy?: string,
        public lastModifiedDate?: Date[]
    ) {
        this.name = name;
        this.locationType = locationType;
        this.globalShopCode = globalShopCode;
        this.localShopCode = localShopCode;
        this.hfmShopCode = hfmShopCode;
        this.cluster = cluster;
        this.country = country;
        this.company = company;
        this.locationStatus = locationStatus;
        this.shopGrade = shopGrade;
        this.operation = operation;
        this.airport = airport;
        this.terminal = terminal;
        this.totalCommercialSpace = totalCommercialSpace;
        this.lastModifiedBy = lastModifiedBy;
        this.lastModifiedDate = lastModifiedDate;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
