import { ILookup } from "./lookup.model";

export interface IFlightInfo {
    securityZone?: ILookup,
    concourse?: string,
    gate?: string,
    schengen?: ILookup
};