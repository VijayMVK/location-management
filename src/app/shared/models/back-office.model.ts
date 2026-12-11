import { ICompany } from 'app/shared/models/company.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import {IBranch} from './branch.model';

export interface IBackOffice {
    id?: number;
    code?: string;
    codeSmall?: string;
    name?: string;
    description?: string;
    label?: string;
    draft?: boolean;
    branchId?: number;
    country?: IManagementCountry;
    company?: ICompany;
    branch?: IBranch;
    backOffice?: IBackOffice;
}

export interface IManagementBackOffice extends IBackOffice {
    codeIso?: string;
    codeAlternative?: string;
}
