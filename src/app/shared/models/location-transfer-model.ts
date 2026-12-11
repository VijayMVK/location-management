import { ILocationGeneralInfo } from './location-general-info.model';
import { IFlightInfo } from './flight-info.model';
import { IServiceDetail } from './service-detail.model';
import { ILocationSelectedBrand } from './location-selected-brand-model';
import { IPosDetails } from './pos-details.model';
import { IContactDetails } from './contact-details.model';
import { IReportingAttributes } from './reporting-attributes-model';
import { ISharedFieldsLocationTransfer } from './shared-fields-location-transfer.model';
import { ILocationRelationsObject } from './location-relation-object.model';

export interface ILocationTransfer extends ILocationGeneralInfo, ISharedFieldsLocationTransfer {
    isAlreadyExistingLocalShopCode?: boolean;
    copyActionId?: number;
    locationRelations?: ILocationRelationsObject;
    flightInfo?: IFlightInfo;
    serviceDetail?: IServiceDetail;
    selectedBrands?: ILocationSelectedBrand;
    localStoreCodeFB?: string;
    posDetails?: IPosDetails;
    contactDetails?: IContactDetails;
    reportingAttributes?: IReportingAttributes;
}
