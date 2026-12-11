import { ICountry } from 'app/shared/models/country.model';

export interface ICompanyOverviewFilters {
    companyCode?: string;
    companyDescription?: string;
    companyTypes?: any[];
    country?: ICountry[];
    lastModifiedDate?: Date[];
    requestStatuses?: any[];
    entityStatuses?: any[];
    companyStatuses?: any[]
}

export class CompanyOverviewFilters implements ICompanyOverviewFilters {
    constructor(
        public companyCode?: string,
        public companyDescription?: string,
        public companyTypes?: any[],
        public country?: ICountry[],
        public lastModifiedDate?: Date[],
        public requestStatuses?: any[],
        public entityStatuses?: any[],
        public companyStatuses?: any[]
    ) {
        this.companyCode = companyCode;
        this.companyDescription = companyDescription;
        this.companyTypes = companyTypes;
        this.country = country;
        this.lastModifiedDate = lastModifiedDate;
        this.requestStatuses = [];
        this.entityStatuses = [];
        this.companyStatuses = [];
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
