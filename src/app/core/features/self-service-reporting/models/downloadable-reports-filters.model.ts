import { ICountry } from 'app/shared/models/country.model';

export interface IDownloadableReportsFilters {
    code?: string;
    name?: string;
    country?: ICountry[];
}

export class DownloadableReportsFilters implements IDownloadableReportsFilters {
    constructor(public code?: string, public name?: string, public country?: ICountry[]) { }
}

export { getValuesFromConstant } from 'app/shared/models/filter-utils';
