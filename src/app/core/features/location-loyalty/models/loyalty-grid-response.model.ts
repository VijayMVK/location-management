import { Page } from 'app/shared/models/page.model';
import { ILoyaltyTableRow } from './loyalty-overview-grid-row.model';
import { ILoyaltyOverviewFilters } from './loyalty-overview-filters.model';

export interface ILoyaltyGridResponse {
    loyaltyGrid: Page<ILoyaltyTableRow>;
    dropdown: ILoyaltyDropdownsResponse;
};

export interface ILoyaltyDropdownsResponse {
    loyaltyParticipation: string[];
    locationStatus: string[];
    brandType: string[];
    locationType: string[];
    terminalType: string[];
    serviceType: string[];
    cuisineType: string[];
    dietaryType: string[];
    activeStatus: string[];
    preOrder: boolean[];
};

export interface ILoyaltyGridRequestParams extends ILoyaltyOverviewFilters {
    page?: number,
    size?: number,
    sort?: string[]
}

export interface IBrands {
    id: number,
    code: string,
    name: string,
    region?: string
}