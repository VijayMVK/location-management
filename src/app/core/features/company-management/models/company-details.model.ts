import { ICurrency } from 'app/shared/models/currency.model';
import { ICompanyGeneralInfo } from 'app/core/features/company-management/models/company-general-info.model';
import { ILookup } from 'app/shared/models/lookup.model';

export interface ICompanyDetails extends ICompanyGeneralInfo {
    companyLegalName?: string;
    companyLegalRepresentative?: string;
    companyRegisterNumber?: string;
    taxNumber?: string;
    address?: string;
    postCode?: string;
    contactPhoneNumber?: string;
    contactNumberPrefix?: string;
    countryISO?: string;
    contactEmail?: string;
    currency?: ICurrency;
    reportingCurrency?: ICurrency;
    companyStatus?: ILookup;
    reportingActiveStatus?: ILookup;
    fieldsWithErrors?: any;
    alreadyInSubmitStatus?: boolean;
}
