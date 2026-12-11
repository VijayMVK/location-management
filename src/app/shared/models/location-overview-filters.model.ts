import { IDropdownResponse } from "app/shared/models/location-management-dropdowns.model";

export interface ILocationOverviewFilters {
    name?: string;
    locationType?: IDropdownResponse[];
    globalShopCode?: string;
    localShopCode?: string;
    reportingActiveStatus?: any[];
    activeStatus?: any[];
    completeStatus?: any[];
    sapSiteCode?: string;
    localStoreName?: string;
    hfmShopCode?: string;
    cluster?: IDropdownResponse[];
    division?: IDropdownResponse[];
    company?: IDropdownResponse[];
    country?: IDropdownResponse[];
    city?: string;
    operation?: string;
    airport?: string;
    terminal?: string;
    supplyChainRegion?: string;
    branch?: string;
    backOffice?: string;
    salesType?: string;
    channel?: string;
    terminalpassengerType?: string;
    shopType?: string;
    financialShopType?: string;
    shopGrade?: string;
    taxationType?: string;
    erpType?: string;
    posTech?: string;
    localSellingCurrency?: string;
    localReportingCurrency?: string;
    locationStatus?: IDropdownResponse[];
    is24HoursValue?: any;
    wsrl1?: string;
    wsrl2?: string;
    operationsGrouping?: string;
    lastModifiedDate?: Date[];
    lastModifiedBy?: string;
    requestStatus?: IDropdownResponse[];
    fileTypes?: any[];
    exclusionOptions?: any[];
    openingDate?: Date[];
    closingDate?: Date[];
    temporaryClosingDate?: Date[];
    wasCopied?: IDropdownResponse[];
}

export class LocationOverviewFilters implements ILocationOverviewFilters {
    constructor(
        public name?: string,
        public locationType?: IDropdownResponse[],
        public globalShopCode?: string,
        public localShopCode?: string,
        public reportingActiveStatus?: any[],
        public activeStatus?: any[],
        public completeStatus?: any[],
        public sapSiteCode?: string,
        public localStoreName?: string,
        public hfmShopCode?: string,
        public cluster?: IDropdownResponse[],
        public division?: IDropdownResponse[],
        public company?: IDropdownResponse[],
        public country?: IDropdownResponse[],
        public city?: string,
        public operation?: string,
        public airport?: string,
        public terminal?: string,
        public supplyChainRegion?: string,
        public branch?: string,
        public backOffice?: string,
        public salesType?: string,
        public channel?: string,
        public terminalpassengerType?: string,
        public shopType?: string,
        public financialShopType?: string,
        public shopGrade?: string,
        public taxationType?: string,
        public erpType?: string,
        public posTech?: string,
        public localSellingCurrency?: string,
        public localReportingCurrency?: string,
        public locationStatus?: IDropdownResponse[],
        public is24HoursValue?: any,
        public wsrl1?: string,
        public wsrl2?: string,
        public operationsGrouping?: string,
        public lastModifiedDate?: Date[],
        public lastModifiedBy?: string,
        public requestStatus?: IDropdownResponse[],
        public fileTypes?: any[],
        public openingDate?: Date[],
        public closingDate?: Date[],
        public temporaryClosingDate?: Date[]
    ) {
        this.name = name;
        this.locationType = locationType;
        this.globalShopCode = globalShopCode;
        this.localShopCode = localShopCode;
        this.reportingActiveStatus = [];
        this.activeStatus = [];
        this.completeStatus = [];
        this.sapSiteCode = sapSiteCode;
        this.localStoreName = localStoreName;
        this.hfmShopCode = hfmShopCode;
        this.cluster = cluster;
        this.division = division;
        this.company = company;
        this.country = country;
        this.city = city;
        this.operation = operation;
        this.airport = airport;
        this.terminal = terminal;
        this.supplyChainRegion = supplyChainRegion;
        this.branch = branch;
        this.backOffice = backOffice;
        this.salesType = salesType;
        this.channel = channel;
        this.terminalpassengerType = terminalpassengerType;
        this.shopType = shopType;
        this.financialShopType = financialShopType;
        this.shopGrade = shopGrade;
        this.taxationType = taxationType;
        this.erpType = erpType;
        this.posTech = posTech;
        this.localSellingCurrency = localSellingCurrency;
        this.localReportingCurrency = localReportingCurrency;
        this.locationStatus = [];
        this.is24HoursValue = [];
        this.wsrl1 = wsrl1;
        this.wsrl2 = wsrl2;
        this.operationsGrouping = operationsGrouping;
        this.lastModifiedDate = lastModifiedDate;
        this.lastModifiedBy = lastModifiedBy;
        this.requestStatus = [];
        this.fileTypes = [];
        this.openingDate = openingDate;
        this.closingDate = closingDate;
        this.temporaryClosingDate = temporaryClosingDate;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
