export interface ILoyaltyOverviewFilters {
    loyaltyParticipation?: string[];
    locationStatus?: string[];
    globalCode?: string;
    storeName?: string;
    localCode?: string;
    brandType?: string[];
    country?: string;
    locationType?: string[];
    transitLocationCode?: string;
    transitLocationName?: string;
    terminalCode?: string;
    terminalType?: string[];
    concourse?: string;
    gate?: string;
    security?: string;
    serviceType?: string[];
    cuisineType?: string[];
    dietaryType?: string[];
    gps?: string;
    menuUrl?: string;
    openTableId?: string;
    googleMaps?: string;
    appleMaps?: string;
    preOrder?: string;
    insertDateClubAvolta?: Date[];
    activeStatus?: string[];
}

export class LoyaltyOverviewFilters implements ILoyaltyOverviewFilters {
    constructor(
    public loyaltyParticipation?: string[],
    public locationStatus?: string[],
    public globalCode?: string,
    public storeName?: string,
    public localCode?: string,
    public brandType?: string[],
    public country?: string,
    public locationType?: string[],
    public transitLocationCode?: string,
    public transitLocationName?: string,
    public terminalCode?: string,
    public terminalType?: string[],
    public concourse?: string,
    public gate?: string,
    public security?: string,
    public serviceType?: string[],
    public cuisineType?: string[],
    public dietaryType?: string[],
    public gps?: string,
    public menuUrl?: string,
    public openTableId?: string,
    public googleMaps?: string,
    public appleMaps?: string,
    public preOrder?: string,
    public insertDateClubAvolta?: Date[],
    public activeStatus?: string[],
    ) {
    this.loyaltyParticipation = loyaltyParticipation;
    this.locationStatus = locationStatus;
    this.globalCode = globalCode;
    this.storeName = storeName;
    this.localCode = localCode;
    this.brandType = brandType;
    this.country = country;
    this.locationType = locationType;
    this.transitLocationCode = transitLocationCode;
    this.transitLocationName = transitLocationName;
    this.terminalCode = terminalCode;
    this.terminalType = terminalType;
    this.concourse = concourse;
    this.gate = gate;
    this.security = security;
    this.serviceType = serviceType;
    this.cuisineType = cuisineType;
    this.dietaryType = dietaryType;
    this.gps = gps;
    this.menuUrl = menuUrl;
    this.openTableId = openTableId;
    this.googleMaps = googleMaps;
    this.appleMaps = appleMaps;
    this.preOrder = preOrder;
    this.insertDateClubAvolta = insertDateClubAvolta;
    this.activeStatus = activeStatus;
    }

    hasEmptyFilters(): boolean {
        return Object.values(this).every(filter => !filter);
    }
};