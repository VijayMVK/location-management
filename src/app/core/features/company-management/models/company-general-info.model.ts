import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { IDivision } from 'app/shared/models/division.model';
import { ICluster } from 'app/shared/models/cluster.model';
import { ILookup } from 'app/shared/models/lookup.model';

export interface ICompanyGeneralInfo {
    id?: number;
    code?: string;
    name?: string;
    companyType?: string;
    sapCode?: string;
    region?: IRegion;
    subregion?: IRegion;
    cluster?: ICluster;
    businessUnit?: ILookup;
    division?: IDivision;
    hfmCode?: string;
    country?: ICountry;
    requestStatus?: string;
    lastModifiedDate?: Date;
    completion?: number;
    activeStatus?: string;
    group?: string;
    companyCode?: string;
    companyName?: string;
    clusterFull?: string;
    divisionFull?: string;
    countryFull?: string;
    businessUnitFull?: string;
}

export interface ICompanyOverviewTableRow extends ICompanyGeneralInfo {
    totalLocations?: number;
    approvedLocations?: number;
    openLocations?: number;
    plannedLocations?: number;
    closedLocations?: number;
}
