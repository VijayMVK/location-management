import { Observable } from "rxjs";
import { HttpResponse } from '@angular/common/http';
import { ILocationTransfer } from './location-transfer-model';
import { IBrand } from 'app/shared/models/brand.model';
import { ILookup } from "./lookup.model";

export interface ILocationHistory {
    historyField: {
        history: string;
    };
    id: number,
    updatedBy: string,
    updatedDate: Date
}
export interface ISaveObservables {
    saveObservable: Observable<HttpResponse<ILocationTransfer>>;
    getHistoryObservable?: Observable<ILocationHistory[]>;
 }

export interface ISaveMethodParams {
    locationId?: number;
    locationDetails: ILocationTransfer;
}

export interface ILocationBrandParams {
    locationBrand: string,
    query: string
};

export type IFbMonoBrandOption = string | ILookup;

export interface IQueryParam {
    query: string
}

export interface ISecurityZoneParams {
    passengerType: string,
    query: string
}

export interface IHybridTypeParams {
    hybridFlag: boolean,
    query: string
}

export interface ISchengenParams {
    region: string,
    query: string
}

export interface IServiceFormatKitchenConceptParams {
    shopType: string,
    query: string
}

export interface IBusinessTypesLevel2Params {
    businessType: string,
    query: string
}

export interface ICustomEvent {
    target : {
        value: string;
    }
}

export interface IFinancialShopTypeParams {
    query: string,
    channel?: string | ILookup
}

export interface IExternalBrandsByIdsResponseType {
    brands: IBrand[],
    totalNumberOfBrands: number;
}
export interface IFbBrandByIdsResponseType {
    externalFbMultiBrands: IBrand[],
    totalNumberOfBrands: number;
}

export interface ISearchEvent {
    items: string[];
    term: string;
}

export interface IOperationParams {
    countryId: number,
    query?: string
}
export interface ITransitLocationParams {
    countryId: number;
    operationId: number;
    query?: string
}
export interface ICityParams {
    countryId: number,
    locationId?: number
};

export type ILocationValidationErrors = { [key: string]: string };