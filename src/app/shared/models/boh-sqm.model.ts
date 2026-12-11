import { ShopSizeEditedIn } from 'app/shared/utils/shop-size-unit.utils';

export interface IBohSqm {
    id?: number;
    storage?: number;
    storageSqf?: number;
    storageDisplayed?: number;
    storageEditedIn?: ShopSizeEditedIn;
    storageReason?: string;
    storageProperty?: unknown;
}
