import { ICompany } from 'app/shared/models/company.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';

export interface IOperationRow {
    id?: number;
    code?: string;
    name?: string;
    country?: IManagementCountry;
    companies?: ICompany[];
    transitLocations?: ITransitLocation[];
    type?: any;
}
