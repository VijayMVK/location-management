import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { ICluster } from './cluster.model';
import { IOperation } from './operation.model';
import { IAirport } from './airport.model';
import { ITerminal } from './terminal.model';
import { ITableRow } from 'app/shared/models/generic-table-row.model';

export interface ILocationSizeGeneralInfo extends ITableRow {
    locationId?: number;
    name?: string;
    locationType?: string;
    globalShopCode?: string;
    localShopCode?: string;
    hfmShopCode?: string;
    cluster?: ICluster;
    region?: IRegion;
    subregion?: IRegion;
    country?: ICountry;
    company?: ICompany;
    locationStatus?: string;
    totalSqm?: number;
    /** Companion feet value for totalSqm from /sizes/filtered (BE name is totalSqf). */
    totalSqf?: number;
    totalFrontOfHouseSqm?: number;
    totalFrontOfHouseSqf?: number;
    totalBackOfHouseSqm?: number;
    totalBackOfHouseSqf?: number;
    totalCommercialSpace?: number;
    totalCommercialSpaceSqf?: number;
    shopGrade?: string;
    operation?: IOperation;
    airport?: IAirport;
    terminal?: ITerminal;
    unmappedSpace?: number;
    unmappedSpaceSqf?: number;
    lastModifiedBy?: string;
    lastModifiedDate?: Date;
    dataAccuracyStatus?: string;
    determinedClass?: string;
    sizeId?: number;
}
