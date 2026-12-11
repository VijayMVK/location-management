import { ShopSizeEditedIn } from 'app/shared/utils/shop-size-unit.utils';

export interface IOtherFohSqm {
    id?: number;
    marketingPromotions?: number;
    marketingPromotionsSqf?: number;
    marketingPromotionsDisplayed?: number;
    marketingPromotionsEditedIn?: ShopSizeEditedIn;
    marketingPromotionsReason?: string;
    marketingPromotionsProperty?: unknown;
    cashPos?: number;
    cashPosSqf?: number;
    cashPosDisplayed?: number;
    cashPosEditedIn?: ShopSizeEditedIn;
    cashPosReason?: string;
    cashPosProperty?: unknown;
    walkway?: number;
    walkwaySqf?: number;
    walkwayDisplayed?: number;
    walkwayEditedIn?: ShopSizeEditedIn;
    walkwayReason?: string;
    walkwayProperty?: unknown;
}
