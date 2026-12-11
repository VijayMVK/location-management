import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { ICountry } from 'app/shared/models/country.model';
import { IOperation } from './operation.model';

export interface IPaxConfigurationSelection {
    subregion?: IRegion;
    country?: ICountry;
    company?: ICompany;
    operation?: IOperation;
}

export interface IPaxData {
    label: string;
    value: string;
    id: number | string;
}

export interface IPaxUploadIndicatorParameter {
    type: string;
    companyIds: number[];
}

export interface IPaxTemplateParameter {
    subregionIds: number[];
    countryIds: number[];
    companyIds: number[];
    period: string[];
    isTerminalShop: boolean;
    isMonthly: boolean;
}

export interface IPaxDataUploadIndicator {
    label: string;
    value: string;
    isCompleted?: boolean;
    isVisible?: boolean;
    showBack?: boolean;
    showNext?: boolean;
    showSave?: boolean;
    showSkip?: boolean;
}

export interface IPaxQuarterIndicator {
    company: ICompany;
    year: number;
    month: number;
    indicator: boolean;
    indicatorType: string;
    period?: string;
    tooltip?: string;
    indicators?: IPaxIndicators[];
}

export interface IPaxIndicators {
    label: string;
    value: boolean;
    id: number;
    disable: boolean;
    tooltip?: string;
}
