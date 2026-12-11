import { ICompany } from 'app/shared/models/company.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { IOperation } from 'app/shared/models/operation.model';

export interface IManagementOperation extends IOperation {
    country?: IManagementCountry;
    companies?: ICompany[];
    transitLocations?: ITransitLocation[];
    includedInPax?: boolean | null;
}
