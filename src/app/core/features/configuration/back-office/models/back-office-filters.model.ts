export interface IBackOfficeFilters {
    name?: string;
    iso2?: string;
    iso3?: string;
    alternateCode?: string;
}

export class BackOfficeFilters implements IBackOfficeFilters {
    constructor(public name?: string, public iso2?: string, public iso3?: string, public alternateCode?: string) { }
}

export { getValuesFromConstant } from 'app/shared/models/filter-utils';