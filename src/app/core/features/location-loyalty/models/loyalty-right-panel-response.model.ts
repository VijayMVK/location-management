import { IWorkingDay } from 'app/shared/models/working-days.model';
import { Is24HoursValue } from 'app/shared/constants/binary-options.constants';
import { ILookup } from 'app/shared/models/lookup.model';

export interface ILoyaltyRightPanelResponse {
    location: ILoyaltyLocation,
    loyalty: ILoyalty
};

export interface ILoyaltyLocation {
    locationId: number;
    globalCode?: string;
    localCode?: string;
    storeName?: string;
    brandType?: string;
    brands?: number;
    country?: string;
    categories?: ILookup[];
    locationType?: string;
    transitLocationCode?: string;
    transitLocationName?: string;
    terminalCode?: string;
    concourse?: string;
    gate?: string;
    security?: string;
    gps?: string;
    locationStatus?: string;
    openingHours?: IWorkingDay[];
    is24HoursValue?: Is24HoursValue;
    serviceType?: string;
    cuisineType?: string;
    activeStatus?: string;
};

export interface ILoyalty {
    id: number;
    locationId: number;
    dietaryTypes?: ILookup[];
    partnerPrograms?: ILookup[];
    locationLongDescription?: string;
    locationPhone?: string;
    loyaltyParticipation?: string;
    insertDateClubAvolta?: Date | string;
    menuUrl?: string;
    googleMaps?: string;
    appleMaps?: string;
    openTableId?: string;
    preOrder?: boolean;
    preorderUrl?: string;
};