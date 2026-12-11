import { ILocationGeneralInfo } from './location-general-info.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { IGpsInformation } from './gps-information-model';
import { IWsrl3 } from './wsrl3-field-model';
import { ISharedFieldsLocationTransfer } from './shared-fields-location-transfer.model';
import { ILocationRelationsObject } from './location-relation-object.model';

export interface ILocationDetails extends ILocationGeneralInfo, ISharedFieldsLocationTransfer {
    fixedAttributes?: string[];
    locationRelations?: ILocationRelationsObject;
    reportingActiveStatus?: string;
    securityZone?: ILookup;
    concourse?: string;
    gate?: string;
    schengen?: ILookup;
    serviceFormat?: ILookup;
    kitchenConcept?: ILookup;
    locationBrand?: string;
    avoltaBrand?: ILookup;
    avoltaFbBrand?: ILookup;
    retailMonoBrand?: ILookup;
    fbMonoBrand?: ILookup;
    localStoreCodeFB?: string;
    posTechType?: ILookup;
    posNo?: number;
    address?: string;
    postCode?: string;
    contactNumberPrefix?: string;
    contactNumber?: string;
    contactEmail?: string;
    gpsInformation?: IGpsInformation;
    contractEndDate?: Date;
    isFranchise?: boolean;
    wsrl3?: IWsrl3;
    group?: string;
    dataAccuracyStatus?: string;
}
