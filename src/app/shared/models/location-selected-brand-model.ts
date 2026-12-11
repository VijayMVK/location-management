import { ILookup } from "./lookup.model";

export interface ILocationSelectedBrand {
    locationBrand?: string;
    avoltaBrand?: ILookup | string;
    avoltaFbBrand?: ILookup | string;
    retailMonoBrand?: ILookup;
    fbMonoBrand?: ILookup;
};
