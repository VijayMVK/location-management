import { ILookup } from 'app/shared/models/lookup.model';
import { IMISCodeFields } from './mis-code.model';
import { ILocationOperationalSize, IShopSize } from './shop-size.model';
import { IWorkingDay } from './working-days.model';
import { ICategory } from 'app/shared/models/category.model';

export interface ISharedFieldsLocationTransfer {
        //fields that are shared by details and transfer models
        misCodes?: IMISCodeFields;
        isWarehouseForDamagedGoods?: boolean;
        categories?: ICategory[];
        isDistributionCenter?: boolean;
        transitType?: string;
        isWalkthrough?: boolean;
        hudsonConcept?: string;
        sapSiteGroupingRequired?: boolean;
        shipToCode?: string;
        globalProfitCenterCode?: string;
        localErpProfitCenterCode?: string;
        localShopPosIds?: string[];
        shopSize?: IShopSize;
        workingDays?: IWorkingDay[];
        locationWorkingDays?: IWorkingDay[];
        multiBrand?: number[];
        fbMultiBrand?: number[];
        temporaryClosingDate?: Date;
        reopeningDate?: Date;
        isreopeningDate?: boolean;
        openingDate?: Date;
        closingDate?: Date;
        fieldsWithErrors?: any;
        fieldsWithWarnings?: Object;
        reasonMessages?: any[];
        alreadyInSubmitStatus?: boolean;
        lastLocationStatus?: string | ILookup;
        latestLocationStatusFromHistory?: string | ILookup;
        completeStatus?: string;
        locationStatusReason?: string;
        countryISO?: string;
        operationsGrouping?: string;
        locationOperationalSize?: ILocationOperationalSize; 
}